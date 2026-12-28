# Quality Insights: relatórios e pipelines flaky

O coletor e analisador determinístico ficam em [automation-exercise](https://github.com/FelipeMedeiros1/automation-exercise)
e [projeto-adk](https://github.com/FelipeMedeiros1/projeto-adk). A IA interpreta resumos
sanitizados, não inventa resultados nem decide a causa raiz sozinha.

## Contrato de entrada

Cada execução segue `qa-run/v1`:
```json
{
  "schema": "qa-run/v1",
  "run_id": "demo-run-1",
  "commit": "demo-commit",
  "suite": "checkout",
  "environment": "sandbox",
  "occurred_at": "2026-01-01T10:00:00Z",
  "tests": [{"id": "checkout::login", "status": "passed"}]
}
```
Exemplo fictício, não é evidência de uso real. Status: passed, failed, skipped, unknown.
IDs de testes estáveis e únicos por execução; run_id único. Suite e ambiente devem
representar escopo equivalente (inclua versão da suíte, navegador/matriz, ambiente
e configuração relevante). A ausência de um teste não é aprovação. Compare histórico
somente da mesma suite e ambiente. Candidato flaky: mesmo teste com aprovação e
falha observadas em runs diferentes do mesmo commit, suite e ambiente; não comprova
causa raiz. Sem tentativas explícitas, não calcule recuperação por retry. Taxa de
sucesso = passed/(passed+failed), em percentual; N/A se o denominador for zero.
A contagem é dos casos observados, não uma garantia de execução completa.

## Saída e revisão

O coletor gera `qa-insights/v1` com contagens, denominadores, tendências e IDs de
execução para investigação. Não confunda falha de pipeline com falha de teste:
em caso de ausência da evidência, informe indisponibilidade. Mantenha logs originais
e dados sensíveis em sistemas aprovados; encaminhe somente resumos revisados.

O relatório executivo deve mostrar total observado, aprovados, falhas, ignorados,
desconhecidos, taxa de sucesso e série histórica; indicar hipóteses de causa,
evidências e ações recomendadas. E-mail semanal e SharePoint são integrações futuras
opcionais, exigindo aprovação, destinatários e credenciais corporativas. O algoritmo
de seleção negativa (ASN) é uma possibilidade de pesquisa, não implementado nesta versão.

## Verificação

`node --test tests/quality-routing.test.cjs` verifica ligações, labels e fallback
sem chamar modelos. No n8n, importe a revisão e teste: "analise o histórico de pipelines
flaky" (Quality Insights), "proponha arquitetura para automação" (Automation Architect)
e "crie cenários Gherkin" (QA Test Designer). O resultado online depende das credenciais,
da validade dos dados e do modelo. Nenhum resultado de LLM é fabricado neste repositório.
