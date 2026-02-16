import { Client } from "discord.js-selfbot-v13";

const client = new Client();

// ─── Estado AFK ────────────────────────────────────────────
let afkAtivo = false;
let afkMensagem = "Estou dormindo 😴";
let afkDesde: Date | null = null;

// Guarda os IDs dos usuários já respondidos para não spammar
const jaRespondido = new Set<string>();

// ─── Prefixo dos comandos ──────────────────────────────────
const PREFIX = ".";

// ─── Eventos ───────────────────────────────────────────────
client.on("ready", () => {
  console.log("━".repeat(45));
  console.log(`✅  Selfbot conectado como ${client.user?.tag}`);
  console.log(`📋  Comandos disponíveis:`);
  console.log(`    ${PREFIX}dormir      → Ativa o modo AFK`);
  console.log(`    ${PREFIX}acordar     → Desativa o modo AFK`);
  console.log(`    ${PREFIX}afkmsg <msg> → Define mensagem AFK`);
  console.log(`    ${PREFIX}afkstatus   → Mostra status atual`);
  console.log("━".repeat(45));
});

client.on("messageCreate", async (message) => {
  // ──────────────────────────────────────────────────────────
  // 1) Processar COMANDOS do próprio usuário
  // ──────────────────────────────────────────────────────────
  if (message.author.id === client.user?.id) {
    const content = message.content.trim();

    // .dormir — ativar AFK
    if (content.toLowerCase() === `${PREFIX}dormir`) {
      afkAtivo = true;
      afkDesde = new Date();
      jaRespondido.clear();
      await message.reply(`💤 **Modo AFK ativado!**\nMensagem: _${afkMensagem}_`);
      console.log(`[AFK] Ativado às ${afkDesde.toLocaleTimeString()}`);
      return;
    }

    // .acordar — desativar AFK
    if (content.toLowerCase() === `${PREFIX}acordar`) {
      if (!afkAtivo) {
        await message.reply("⚠️ Você não está em modo AFK.");
        return;
      }
      const tempo = afkDesde ? tempoFormatado(afkDesde) : "desconhecido";
      afkAtivo = false;
      afkDesde = null;
      jaRespondido.clear();
      await message.reply(`☀️ **Modo AFK desativado!**\nVocê ficou AFK por: _${tempo}_`);
      console.log(`[AFK] Desativado`);
      return;
    }

    // .afkmsg <mensagem> — definir mensagem AFK customizada
    if (content.toLowerCase().startsWith(`${PREFIX}afkmsg `)) {
      const novaMensagem = content.slice(`${PREFIX}afkmsg `.length).trim();
      if (!novaMensagem) {
        await message.reply("⚠️ Use: `.afkmsg <sua mensagem>`");
        return;
      }
      afkMensagem = novaMensagem;
      await message.reply(`✅ Mensagem AFK atualizada para: _${afkMensagem}_`);
      console.log(`[AFK] Mensagem alterada: "${afkMensagem}"`);
      return;
    }

    // .afkstatus — ver status atual
    if (content.toLowerCase() === `${PREFIX}afkstatus`) {
      if (afkAtivo) {
        const tempo = afkDesde ? tempoFormatado(afkDesde) : "desconhecido";
        await message.reply(
          `📊 **Status AFK**\n` +
          `• Ativo: ✅\n` +
          `• Tempo AFK: _${tempo}_\n` +
          `• Mensagem: _${afkMensagem}_\n` +
          `• Respondidos: ${jaRespondido.size} usuário(s)`
        );
      } else {
        await message.reply(`📊 **Status AFK**\n• Ativo: ❌`);
      }
      return;
    }

    // Se o usuário enviou qualquer outra mensagem, desativa o AFK automaticamente
    // (opcional — remova este bloco se não quiser esse comportamento)
    // if (afkAtivo) {
    //   afkAtivo = false;
    //   afkDesde = null;
    //   jaRespondido.clear();
    //   console.log(`[AFK] Desativado automaticamente (você enviou uma mensagem)`);
    // }

    return; // Não processar mais nada para mensagens próprias
  }

  // ──────────────────────────────────────────────────────────
  // 2) Responder automaticamente quando AFK está ativo
  // ──────────────────────────────────────────────────────────
  if (!afkAtivo) return;

  const isDM = !message.guild; // mensagem direta
  const foiMencionado = message.mentions.has(client.user!.id);

  if (isDM || foiMencionado) {
    // Evita responder o mesmo usuário várias vezes
    if (jaRespondido.has(message.author.id)) return;
    jaRespondido.add(message.author.id);

    const tempo = afkDesde ? tempoFormatado(afkDesde) : "";
    const resposta = `💤 ${afkMensagem}${tempo ? `\n⏱️ _AFK há ${tempo}_` : ""}`;

    try {
      await message.reply(resposta);
      console.log(
        `[AFK] Respondido para ${message.author.tag} ${isDM ? "(DM)" : `(#${(message.channel as any).name})`}`
      );
    } catch (err) {
      console.error(`[AFK] Erro ao responder ${message.author.tag}:`, err);
    }
  }
});

// ─── Função auxiliar para formatar tempo ────────────────────
function tempoFormatado(desde: Date): string {
  const diff = Date.now() - desde.getTime();
  const seg = Math.floor(diff / 1000) % 60;
  const min = Math.floor(diff / 60000) % 60;
  const hrs = Math.floor(diff / 3600000);

  const partes: string[] = [];
  if (hrs > 0) partes.push(`${hrs}h`);
  if (min > 0) partes.push(`${min}m`);
  if (seg > 0 || partes.length === 0) partes.push(`${seg}s`);

  return partes.join(" ");
}

// ─── Login ─────────────────────────────────────────────────
const TOKEN = process.env.DISCORD_TOKEN || "SEU_TOKEN_AQUI";

if (TOKEN === "SEU_TOKEN_AQUI") {
  console.error("❌ Configure seu token! Edite o arquivo src/index.ts ou defina a variável DISCORD_TOKEN.");
  console.error("   Para pegar seu token: Abra o Discord no navegador → F12 → Console → cole:");
  console.error('   webpackChunkdiscord_app.push([[Symbol()],{},e=>{m=[];for(let c in e.c)m.push(e.c[c]);});;m.find(m=>m?.exports?.default?.getToken!==void 0).exports.default.getToken()');
  process.exit(1);
}

client.login(TOKEN);
