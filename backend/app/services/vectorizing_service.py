# app/services/vectorizing_service.py

import os
import chromadb

from langchain_chroma import Chroma
from langchain_ollama import OllamaEmbeddings
from langchain_core.documents import Document


class VectorizingService:
    def __init__(self):
        self.embeddings = OllamaEmbeddings(
            model=os.getenv("OLLAMA_EMBED_MODEL", "nomic-embed-text"),
            base_url=os.getenv("OLLAMA_BASE_URL", "http://ollama:11434"),
        )

        self.chroma_client = chromadb.HttpClient(
            host=os.getenv("CHROMA_HOST", "chroma"),
            port=int(os.getenv("CHROMA_PORT", "8000")),
        )

        self.vectorstore = Chroma(
            client=self.chroma_client,
            collection_name="test_report_context",
            embedding_function=self.embeddings,
        )

    def vectorize_test_context(self, test_id: str, test_name: str, context: str):
        doc = Document(
            page_content=context,
            metadata={
                "test_id": str(test_id),
                "doc_type": "test_context",
                "test_name": test_name,
            },
        )

        self.vectorstore.add_documents(
            documents=[doc],
            ids=[f"test_context_{test_id}"],
        )

    def retrieve_context(self, test_id: str, query: str, k: int = 4):
        return self.vectorstore.similarity_search(
            query=query,
            k=k,
            filter={"test_id": str(test_id)},
        )