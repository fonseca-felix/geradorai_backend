import os
import json
from flask import Flask, jsonify, request
from flask_cors import CORS
from google import genai
from google.genai import types
from dotenv import load_dotenv

from config import RECEITA_SCHEMA, SYSTEM_INSTRUCTION

load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# Se não existir em .env, tenta carregar a chave de `experimento.py` (arquivo no diretório pai)
if not GEMINI_API_KEY:
    try:
        import sys
        from pathlib import Path

        parent = Path(__file__).resolve().parent.parent
        if str(parent) not in sys.path:
            sys.path.insert(0, str(parent))

        import experimento
        GEMINI_API_KEY = getattr(experimento, "CHAVE_API", None)
        if GEMINI_API_KEY:
            print("GEMINI_API_KEY carregada de experimento.py (CHAVE_API).")
    except Exception:
        pass

if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY não encontrada. Adicione sua chave no arquivo .env ou em experimento.py")

client = genai.Client(api_key=GEMINI_API_KEY)

app = Flask(__name__)
CORS(app)


def generate_recipe(ingredientes):
    lista_ingredientes = ", ".join(ingredientes)
    conteudo_prompt = f"Crie uma receita utilizando obrigatoriamente estes ingredientes: {lista_ingredientes}."

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=conteudo_prompt,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
            response_mime_type="application/json",
            response_schema=RECEITA_SCHEMA,
        )
    )
    return response.text


@app.route("/")
def root():
    return jsonify({
        "status": "success",
        "message": "API Gerador de Receitas funcionando!",
        "version": "1.0"
    }), 200


@app.route("/generate", methods=["POST"])
def generate():
    data = request.get_json()

    if not data or "ingredientes" not in data:
        return jsonify({
            "status": "error",
            "message": "Por favor, envie uma lista de ingredientes no formato JSON."
        }), 400

    ingredientes = data.get("ingredientes", [])

    if not isinstance(ingredientes, list) or len(ingredientes) < 3:
        return jsonify({
            "status": "error",
            "message": "Você precisa fornecer no mínimo 3 ingredientes."
        }), 400

    try:
        receita_json_string = generate_recipe(ingredientes)
        receita_estruturada = json.loads(receita_json_string)

        return jsonify({
            "status": "success",
            "ingredientes_enviados": ingredientes,
            "dados_receita": receita_estruturada
        }), 200

    except Exception as e:
        return jsonify({
            "status": "error",
            "message": f"Erro ao gerar a receita: {str(e)}"
        }), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
