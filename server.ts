import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY não configurada no painel Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
      model: 'gemini-4-hydrogen',
    });
  });

  // AI Prompt Evolver: transforms raw user prompt into an advanced architectural / game / Android prompt
  app.post('/api/ai/enhance-prompt', async (req, res) => {
    try {
      const { rawPrompt, targetApp, goal } = req.body as {
        rawPrompt?: string;
        targetApp?: string;
        goal?: string;
      };

      if (!rawPrompt || !rawPrompt.trim()) {
        res.status(400).json({ error: 'Informe um prompt inicial para aprimoramento.' });
        return;
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Transforme este pedido simples em um Super Prompt Técnico estruturado para o aplicativo "${targetApp || 'Gemini'}" com foco em "${goal || 'Criação de Jogos e Arquitetura Android'}":\n\n"${rawPrompt.trim()}"`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'Você é o NEXUS AI Evolver. Responda em JSON estruturado em Português do Brasil contendo: evolvedPrompt (texto completo pronto para colar no ChatGPT/Gemini com arquitetura, restrições de desempenho, controles e critérios de teste), checklist (array de 4 itens curtos) e recommendedFormat (uma extensão .nexus/.ngame/.ncmd).',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              evolvedPrompt: { type: Type.STRING },
              checklist: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              recommendedFormat: { type: Type.STRING },
            },
            required: ['evolvedPrompt', 'checklist', 'recommendedFormat'],
          },
        },
      });

      const payload = JSON.parse((response.text ?? '{}').trim());
      res.json(payload);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao processar aprimoramento com IA.';
      res.status(500).json({ error: message });
    }
  });

  // AI HTML5 Game Studio: generates a complete self-contained playable HTML5 Canvas game
  app.post('/api/ai/generate-game', async (req, res) => {
    try {
      const { idea, style } = req.body as { idea?: string; style?: string };
      if (!idea || !idea.trim()) {
        res.status(400).json({ error: 'Descreva a ideia do jogo para gerar o código HTML5.' });
        return;
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Crie um jogo HTML5 Canvas completo, responsivo (funciona em teclado e toque/pointer), autocontido em um único documento HTML válido (<!DOCTYPE html>...) sobre: "${idea.trim()}". Estilo visual: "${style || 'Minecraft Cyber-Cartoon cobalto, ciano e verde-lima'}".`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          systemInstruction:
            'Você é um engenheiro sênior de jogos HTML5 Canvas. Retorne JSON válido com title (nome curto), controlsHint (1 frase curta) e htmlCode (código HTML completo 100% executável, sem dependências externas, sem alert/confirm, com pontuação na tela, botão ou clique para reiniciar após game over, suporte a setas/WASD e pointerdown/touch para celulares).',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              controlsHint: { type: Type.STRING },
              htmlCode: { type: Type.STRING },
            },
            required: ['title', 'controlsHint', 'htmlCode'],
          },
        },
      });

      const payload = JSON.parse((response.text ?? '{}').trim());
      res.json(payload);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro ao gerar jogo HTML5.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NEXUS REBOOT X server listening on http://localhost:${PORT}`);
  });
}

startServer();
