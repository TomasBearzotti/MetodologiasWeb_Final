# Quickstart & Validation Guide: Asistente Conversacional IA (Gemini + LangChain)

**Feature**: `009-llm-agent-chat`  
**References**: [spec.md](spec.md) · [data-model.md](data-model.md) · [contracts/agent-chat-api.md](contracts/agent-chat-api.md)

---

## 1. Configuración de variables de entorno

Cargar en `backend/.env` (y en **Render → Environment** para producción):

```env
GEMINI_API_KEY=tu_clave_de_google_ai_studio
LLM_MODEL=gemini-2.5-flash
```

---

## 2. Compilación de Backend y Frontend

```powershell
npm run --prefix backend build
npm run --prefix frontend build
```

**Resultado esperado**: ambos builds finalizan con `exit code 0` y sin `@langchain/groq` en `backend/package.json`.

---

## 3. Verificación de arranque perezoso y validación Zod

- Arrancar `backend` sin `GEMINI_API_KEY` → `/health` y `/api/events` funcionan normalmente; `POST /api/agent/chat` responde `503` controlado.
- Enviar `{ "message": "" }` o mensaje de > 1000 caracteres → responde `400`.
- Abrir `http://localhost:3000/api/docs` → comprobar tag `Agent` y endpoint `POST /agent/chat`.

---

## 4. Verificación conversacional en Frontend

1. Abrir `http://localhost:5173/` (sin necesidad de iniciar sesión).
2. Hacer clic en el botón flotante del asistente (esquina inferior derecha).
3. Probar una sugerencia rápida (*"¿Qué eventos hay disponibles?"*) y una pregunta con filtro (*"Mostrame eventos por menos de $15.000"*).
4. Verificar que muestra *"Pensando..."*, responde en Markdown con datos reales de MongoDB, soporta repreguntas y permite limpiar la conversación.
