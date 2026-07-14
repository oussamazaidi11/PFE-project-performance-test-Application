import csv
import io
from uuid import UUID

from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from sqlalchemy.orm import Session

from app.models.report import Report
from app.models.test import Test
from app.models.enums import MimeType
from app.services.metric_service import get_latest_test_metric
from app.services.vectorizing_service import VectorizingService
from app.services.ai_report_service import generate_ai_report_analysis


def generate_report_service(
    db: Session,
    test_id: UUID,
    description: str,
    mime_type: MimeType,
):
    test = db.query(Test).filter(Test.id == test_id).first()

    if not test:
        raise ValueError("Test not found")

    latest_metric = get_latest_test_metric(db=db, test_id=test_id)

    if not latest_metric:
        raise ValueError("No metrics found for this test")

    # 1. Retrieve RAG context from Chroma
    vector_service = VectorizingService()

    retrieval_query = f"""
    Test report context.
    Test name: {getattr(test, "scenario_name", "") or getattr(test, "name", "")}
    Test status: {getattr(test, "status", "")}
    Metrics: average response time, throughput, p95, p99, error rate, cpu usage, memory usage.
    """

    context_docs = vector_service.retrieve_context(
        test_id=str(test.id),
        query=retrieval_query,
        k=4,
    )

    # 2. Generate AI analysis with Ollama
    ai_analysis = generate_ai_report_analysis(
        test=test,
        metric=latest_metric,
        description=description,
        context_docs=context_docs,
    )

    # 3. Save report metadata in DB
    report = Report(
        test_id=test.id,
        description=description,
        mime_type=mime_type,
    )

    db.add(report)
    db.commit()
    db.refresh(report)

    # 4. Generate requested file format
    if mime_type == MimeType.PDF:
        file_content = generate_pdf_report(
            test=test,
            metric=latest_metric,
            description=description,
            ai_analysis=ai_analysis,
        )
        filename = f"test-report-{test.id}.pdf"
        content_type = "application/pdf"

    elif mime_type == MimeType.CSV:
        file_content = generate_csv_report(
            test=test,
            metric=latest_metric,
            description=description,
            ai_analysis=ai_analysis,
        )
        filename = f"test-report-{test.id}.csv"
        content_type = "text/csv"

    else:
        raise ValueError("Unsupported file type")

    return {
        "report": report,
        "file_content": file_content,
        "filename": filename,
        "content_type": content_type,
    }


def generate_csv_report(
    test: Test,
    metric,
    description: str,
    ai_analysis: str,
) -> bytes:
    output = io.StringIO()
    writer = csv.writer(output)

    writer.writerow(["Report Description", description])
    writer.writerow([])

    writer.writerow(["Test Details NB:latest test execution"])
    writer.writerow(["Test ID", test.id])
    writer.writerow(["Test Name", getattr(test, "scenario_name", "") or getattr(test, "name", "")])
    writer.writerow(["Created At", getattr(test, "created_at", "")])
    writer.writerow([])

    writer.writerow(["Latest Metrics"])
    writer.writerow(["Average Response Time", metric.avg_response_time])
    writer.writerow(["Throughput", metric.throughput])
    writer.writerow(["P95", metric.p95])
    writer.writerow(["P99", metric.p99])
    writer.writerow(["Error Rate", metric.error_rate])
    writer.writerow(["CPU Usage", metric.cpu_usage])
    writer.writerow(["Memory Usage", metric.memory_usage])
    writer.writerow(["Metric Timestamp", metric.timestamp])
    writer.writerow([])

    writer.writerow(["AI Analysis"])
    writer.writerow([ai_analysis])

    return output.getvalue().encode("utf-8")


def generate_pdf_report(
    test: Test,
    metric,
    description: str,
    ai_analysis: str,
) -> bytes:
    buffer = io.BytesIO()

    pdf = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4

    y = height - 50
    left_margin = 50
    line_height = 15
    max_chars_per_line = 95

    def new_page_if_needed(current_y: float) -> float:
        if current_y < 60:
            pdf.showPage()
            pdf.setFont("Helvetica", 10)
            return height - 50
        return current_y

    def draw_wrapped_text(text: str, x: int, current_y: float, font_name="Helvetica", font_size=10):
        pdf.setFont(font_name, font_size)

        if text is None:
            text = ""

        text = str(text)

        for raw_line in text.split("\n"):
            line = raw_line.strip()

            if not line:
                current_y -= line_height
                current_y = new_page_if_needed(current_y)
                continue

            while len(line) > max_chars_per_line:
                part = line[:max_chars_per_line]
                pdf.drawString(x, current_y, part)
                current_y -= line_height
                current_y = new_page_if_needed(current_y)
                line = line[max_chars_per_line:]

            pdf.drawString(x, current_y, line)
            current_y -= line_height
            current_y = new_page_if_needed(current_y)

        return current_y

    pdf.setFont("Helvetica-Bold", 16)
    pdf.drawString(left_margin, y, "Test Report")

    y -= 40
    pdf.setFont("Helvetica-Bold", 12)
    pdf.drawString(left_margin, y, "Description")

    y -= 20
    y = draw_wrapped_text(description, left_margin, y)

    y -= 20
    y = new_page_if_needed(y)

    pdf.setFont("Helvetica-Bold", 12)
    pdf.drawString(left_margin, y, "Test Details")

    y -= 20
    pdf.setFont("Helvetica", 10)

    test_details = [
        ("Test ID", test.id),
        ("Test Name", getattr(test, "scenario_name", "") or getattr(test, "name", "")),
        ("Test Status", getattr(test, "status", "")),
        ("Created At", getattr(test, "created_at", "")),
    ]

    for label, value in test_details:
        y = new_page_if_needed(y)
        pdf.drawString(left_margin, y, f"{label}: {value}")
        y -= 18

    y -= 20
    y = new_page_if_needed(y)

    pdf.setFont("Helvetica-Bold", 12)
    pdf.drawString(left_margin, y, "Latest Metrics")

    y -= 20
    pdf.setFont("Helvetica", 10)

    metrics = [
        ("Average Response Time", metric.avg_response_time),
        ("Throughput", metric.throughput),
        ("P95", metric.p95),
        ("P99", metric.p99),
        ("Error Rate", metric.error_rate),
        ("CPU Usage", metric.cpu_usage),
        ("Memory Usage", metric.memory_usage),
        ("Metric Timestamp", metric.timestamp),
    ]

    for label, value in metrics:
        y = new_page_if_needed(y)
        pdf.drawString(left_margin, y, f"{label}: {value}")
        y -= 18

    y -= 25
    y = new_page_if_needed(y)

    pdf.setFont("Helvetica-Bold", 12)
    pdf.drawString(left_margin, y, "AI Analysis")

    y -= 20
    y = draw_wrapped_text(ai_analysis, left_margin, y)

    pdf.save()

    buffer.seek(0)
    return buffer.getvalue()