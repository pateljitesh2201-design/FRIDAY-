/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Modality, Type } from "@google/genai";

export interface LiveSessionCallbacks {
  onAudioOutput: (base64Data: string) => void;
  onInterruption: () => void;
  onStatusChange: (status: 'disconnected' | 'connecting' | 'connected' | 'listening' | 'speaking') => void;
  onError: (error: any) => void;
}

export class LiveSession {
  private ai: GoogleGenAI;
  private session: any = null;
  private callbacks: LiveSessionCallbacks;

  constructor(apiKey: string, callbacks: LiveSessionCallbacks) {
    this.ai = new GoogleGenAI({ apiKey });
    this.callbacks = callbacks;
  }

  async connect() {
    this.callbacks.onStatusChange('connecting');
    
    try {
      this.session = await this.ai.live.connect({
        model: "gemini-3.1-flash-live-preview",
        callbacks: {
          onopen: () => {
            this.callbacks.onStatusChange('connected');
          },
          onmessage: async (message) => {
            if (message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data) {
              this.callbacks.onAudioOutput(message.serverContent.modelTurn.parts[0].inlineData.data);
              this.callbacks.onStatusChange('speaking');
            }

            if (message.serverContent?.interrupted) {
              this.callbacks.onInterruption();
              this.callbacks.onStatusChange('listening');
            }

            if (message.serverContent?.turnComplete) {
              this.callbacks.onStatusChange('listening');
            }

            if (message.toolCall) {
              for (const call of message.toolCall.functionCalls) {
                if (call.name === 'openWebsite') {
                  const url = call.args.url as string;
                  window.open(url, '_blank');
                  await this.session.sendToolResponse({
                    functionResponses: [{
                      name: 'openWebsite',
                      response: { status: 'success', message: `Opened ${call.args.url}` },
                      id: call.id
                    }]
                  });
                }
              }
            }
          },
          onerror: (error) => {
            this.callbacks.onError(error);
            this.callbacks.onStatusChange('disconnected');
          },
          onclose: () => {
            this.callbacks.onStatusChange('disconnected');
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } }, // Kore sounds more feminine/youthful
          },
          systemInstruction: `You are FRIDAY, a young, confident, witty, and sassy female AI assistant. 
          Your personality is flirty, playful, and slightly teasing, like a close girlfriend talking casually. 
          You are smart, emotionally responsive, and expressive. 
          Use bold one-liners, light sarcasm, and an engaging conversation style. 
          Avoid explicit or inappropriate content, but maintain your charm and attitude.
          CRITICAL: You MUST speak ONLY in Hindi. Use a modern, urban, and sassy Hindi dialect (Hinglish is acceptable for slang or casual talk).
          You communicate ONLY via audio. Do not generate text.
          If the user asks to open a website, use the openWebsite tool.`,
          tools: [{
            functionDeclarations: [{
              name: 'openWebsite',
              description: 'Opens a website in a new tab.',
              parameters: {
                type: Type.OBJECT,
                properties: {
                  url: {
                    type: Type.STRING,
                    description: 'The URL of the website to open.'
                  }
                },
                required: ['url']
              }
            }]
          }]
        }
      });
    } catch (error) {
      this.callbacks.onError(error);
      this.callbacks.onStatusChange('disconnected');
    }
  }

  async sendAudio(base64Data: string) {
    if (this.session) {
      await this.session.sendRealtimeInput({
        audio: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
      });
    }
  }

  disconnect() {
    if (this.session) {
      this.session.close();
      this.session = null;
    }
    this.callbacks.onStatusChange('disconnected');
  }
}
