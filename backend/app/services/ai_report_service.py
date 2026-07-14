# app/services/ai_report_service.py

import os

from langchain_ollama import ChatOllama


def generate_ai_report_analysis(test, metric, description: str, context_docs: list) -> str:
    llm = ChatOllama(
        model=os.getenv("OLLAMA_LLM_MODEL", "llama3.1"),
        base_url=os.getenv("OLLAMA_BASE_URL", "http://ollama:11434"),
        temperature=0,
    )

    context_text = "\n\n".join([doc.page_content for doc in context_docs])

    prompt = f"""
You are a QA performance test report generator.

Use ONLY the provided data.
Do not invent metrics.
Do not invent test results.
Do not invent thresholds.

Report description:
{description}

Test info:
- Test ID: {test.id}
- Test name: {getattr(test, "scenario_name", "")}
- Test status: {getattr(test, "status", "")}
- Created at: {getattr(test, "created_at", "")}

Latest metrics:
- Average response time: {metric.avg_response_time} ms
- Throughput: {metric.throughput} requests/second
- P95: {metric.p95} ms
- P99: {metric.p99} ms
- Error rate: {metric.error_rate}
- CPU usage: {metric.cpu_usage}
- Memory usage: {metric.memory_usage} MB
- Timestamp: {metric.timestamp}

Metric interpretation rules:
- Do not say a metric is good, bad, high, low, slow, or fast unless a threshold is provided.
- If no threshold is provided, describe the value neutrally.
- Average response time, P95, and P99 are latency metrics in milliseconds.
- P95 means 95% of requests completed at or below that value.
- P99 means 99% of requests completed at or below that value.
- Error rate unit is ambiguous unless explicitly stated.
- CPU usage unit is ambiguous unless explicitly stated.
- Memory usage is in MB.
- Recommendations must be based only on observed metrics, not assumed infrastructure problems.

Retrieved context:
{context_text}

Generate a concise test report analysis with these sections:

1. Executive Summary
2. Performance Analysis
3. Reliability Analysis
4. Resource Usage Analysis
5. Risks
6. Recommendations
"""

    response = llm.invoke(prompt)
    return response.content