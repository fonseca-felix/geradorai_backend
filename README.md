# Gerador de Receitas com Gemini AI

API simples em Flask que recebe uma lista de ingredientes e retorna uma receita estruturada via Gemini (Google).

## Como usar

1. Copie `.env` e substitua `YOUR_GEMINI_API_KEY_HERE` pela sua chave real.
2. Crie e ative um virtualenv (recomendado):

```bash
python -m venv venv
# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate
```

3. Instale dependências:

```bash
pip install -r requirements.txt
```

4. Execute a API:

```bash
python app.py
```

5. Teste com POST em `http://127.0.0.1:5000/generate` com JSON:

```json
{ "ingredientes": ["ovo", "queijo", "tomate"] }
```

## Notas
- Não compartilhe sua chave. Use `.gitignore` (já incluído).
- Ajuste `RECEITA_SCHEMA` em `config.py` conforme necessário.
