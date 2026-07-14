FROM python:3.11-slim

WORKDIR /locust

COPY requirements.txt /locust/requirements.txt

RUN pip install --no-cache-dir --default-timeout=120 -r requirements.txt

COPY locustfile.py /locust/locustfile.py

EXPOSE 808