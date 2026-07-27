# HazelJS Legal Document Analyzer

A professional HazelJS agents blog example that uses production-minded patterns for legal document analysis automation.

It demonstrates:

- `@Agent`, `@Tool`, and `@Delegate` for focused agent responsibilities
- `AgentModule.forRoot()` with observability, metrics, retries, circuit breaker, and rate limiting
- Supervisor routing across document parsing, term extraction, risk analysis, and obligation summarization specialists
- RAG over legal document database with `RAGPipeline` and `MemoryVectorStore`
- Guardrails for PII redaction and content safety in legal documents
- Evals with `@hazeljs/eval`
- Built-in HazelJS Inspector at `/__hazel`

## Run

```bash
npm install
npm run build
npm run eval
npm run dev
```

The app listens on `http://localhost:3000` by default.

## Try It

```bash
curl -s -X POST http://localhost:3000/legal/supervisor \
  -H 'content-type: application/json' \
  -d '{"message":"Analyze this contract: Indemnification Clause: Party A agrees to indemnify and hold harmless Party B from any claims arising from negligence. Extract terms, analyze risks, and summarize obligations.","userId":"legal-analyst-1"}'
```

Open the inspector:

```txt
http://localhost:3000/__hazel
```

The demo uses a deterministic local provider, so no API key is required.

## Architecture

### Agents

- **DocumentParserAgent**: Parses legal documents to extract structure, key sections, and metadata
- **TermExtractorAgent**: Extracts legal terms, definitions, and context from documents
- **RiskAnalyzerAgent**: Analyzes legal documents for risks and provides mitigation strategies
- **ObligationSummarizerAgent**: Summarizes legal obligations, deadlines, and responsible parties
- **LegalManagerAgent**: Orchestrates the workflow with supervisor routing

### Features

- **Multi-agent delegation**: Each agent handles a specific aspect of legal document analysis
- **RAG-powered document search**: Semantic search over legal document database
- **Risk assessment**: Identifies legal risks with severity levels and mitigation strategies
- **Obligation tracking**: Extracts obligations with deadlines and responsible parties
- **Term extraction**: Identifies legal terms with definitions and context
- **Guardrails**: PII redaction and content safety for legal document processing

## HazelJS Packages Used

- `@hazeljs/agent` ^1.0.3 - Agent runtime with tools, memory, and delegation
- `@hazeljs/ai` ^1.0.3 - AI integration module
- `@hazeljs/cache` ^1.0.3 - Caching layer
- `@hazeljs/config` ^1.0.3 - Configuration management
- `@hazeljs/core` ^1.0.3 - Core framework with DI and routing
- `@hazeljs/eval` ^1.0.3 - Evaluation toolkit
- `@hazeljs/guardrails` ^1.0.3 - Content safety and PII handling
- `@hazeljs/inspector` ^1.0.3 - Runtime inspector and DevTools
- `@hazeljs/observability` ^1.0.3 - OpenTelemetry observability
- `@hazeljs/prompts` ^1.0.3 - Prompt engineering utilities
- `@hazeljs/rag` ^1.0.3 - Retrieval-augmented generation
- `@hazeljs/resilience` ^1.0.3 - Resilience patterns (retry, circuit breaker)

## License

Apache-2.0
