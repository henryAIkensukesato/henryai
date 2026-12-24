"use strict";

// ==========================================
// HENRYAI 4.2 - APRENDIZADO POR CATEGORIAS
// ==========================================

// 1. ELEMENTOS DA INTERFACE

const campo = document.getElementById("mensagem");
const chat = document.getElementById("chat");

if (!campo || !chat) {
    throw new Error("Elementos do chat não encontrados.");
}

// 2. CHAVES DE ARMAZENAMENTO

const CHAVE_HISTORICO = "henryai_historico";
const CHAVE_MEMORIA = "henryai_memoria";
const CHAVE_CONTEXTO = "henryai_contexto";
const CHAVE_PERSONALIDADE = "henryai_personalidade";
const CHAVE_CATEGORIAS = "henryai_categorias";

// 3. ESTADO

let respostasAprendidas = carregarMemoria();

let personalidade =
    localStorage.getItem(CHAVE_PERSONALIDADE) || "normal";

let ultimoAssunto = null;
let perguntaPendente = null;
let fraseParaCategorizar = null;

// 4. PERSONALIDADES

const personalidades = {
    normal: "Personalidade normal ativada!",
    engracada: "Modo engraçado ativado! 😂",
    formal: "Modo formal ativado."
};

function alterarPersonalidade(texto) {
    const mensagem = processarMensagem(texto);

    if (
        mensagem.includes("modo engracado") ||
        mensagem.includes("seja mais engracada")
    ) {
        personalidade = "engracada";
    } else if (
        mensagem.includes("modo formal") ||
        mensagem.includes("seja mais formal")
    ) {
        personalidade = "formal";
    } else if (
        mensagem.includes("modo normal") ||
        mensagem.includes("personalidade normal")
    ) {
        personalidade = "normal";
    } else {
        return null;
    }

    localStorage.setItem(
        CHAVE_PERSONALIDADE,
        personalidade
    );

    return personalidades[personalidade];
}

function aplicarPersonalidade(resposta) {
    if (personalidade === "engracada") {
        const complementos = [" 😂", " KKK!", " 😎"];

        return resposta +
            complementos[
                Math.floor(Math.random() * complementos.length)
            ];
    }

    if (personalidade === "formal") {
        return "Certamente. " + resposta;
    }

    return resposta;
}

// 5. RESPOSTAS INICIAIS

const respostasIniciais = {
    "ola": "Olá! Como você está?",
    "oi": "Oi! Tudo bem?",
    "qual seu nome": "Meu nome é HenryAI!",
    "como voce esta": "Estou funcionando perfeitamente!",
    "o que voce pode fazer":
        "Posso conversar e responder perguntas que conheço.",
    "quem me criou": "Fui criada por Henry!",
    "quem te criou": "Fui criada por Henry!",
    "tchau": "Até mais! Foi bom conversar com você.",
    "obrigado": "Por nada! Estou aqui para ajudar.",
    "bom dia": "Bom dia! Como posso ajudar?",
    "boa noite": "Boa noite! Como posso ajudar.",
    "voce e uma inteligencia artificial":
        "Sim! Sou a HenryAI, uma inteligência artificial em desenvolvimento."
};

// 6. NORMALIZAÇÃO

function processarMensagem(texto) {
    return texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[.,!?;:]/g, "")
        .trim()
        .replace(/\s+/g, " ");
}

// 7. MEMÓRIA DE RESPOSTAS

function carregarMemoria() {
    try {
        const memoria = JSON.parse(
            localStorage.getItem(CHAVE_MEMORIA) || "{}"
        );

        return memoria &&
            typeof memoria === "object" &&
            !Array.isArray(memoria)
            ? memoria
            : {};
    } catch (erro) {
        return {};
    }
}

function salvarMemoria() {
    localStorage.setItem(
        CHAVE_MEMORIA,
        JSON.stringify(respostasAprendidas)
    );
}

// 8. CATEGORIAS

const intencoes = {
    identidade: {
        frases: [
            "qual seu nome",
            "como voce se chama",
            "quem e voce",
            "qual sua identidade"
        ],
        resposta: "Meu nome é HenryAI!"
    },

    criador: {
        frases: [
            "quem te criou",
            "quem fez voce",
            "quem desenvolveu voce",
            "quem e seu criador",
            "quem programou voce"
        ],
        resposta: "Fui criada por Henry!"
    },

    saudacao: {
        frases: [
            "oi",
            "ola",
            "bom dia",
            "boa tarde",
            "boa noite"
        ],
        resposta: "Olá! Como você está?"
    },

    funcionamento: {
        frases: [
            "como voce esta",
            "esta tudo bem com voce",
            "como vai voce"
        ],
        resposta: "Estou funcionando perfeitamente!"
    }
};

// Carregar frases que foram ensinadas

function carregarCategorias() {
    try {
        const dados = JSON.parse(
            localStorage.getItem(CHAVE_CATEGORIAS) || "{}"
        );

        if (
            dados &&
            typeof dados === "object" &&
            !Array.isArray(dados)
        ) {
            for (const categoria in intencoes) {
                if (Array.isArray(dados[categoria])) {
                    dados[categoria].forEach(function(frase) {
                        if (
                            typeof frase === "string" &&
                            !intencoes[categoria].frases.includes(frase)
                        ) {
                            intencoes[categoria].frases.push(frase);
                        }
                    });
                }
            }
        }
    } catch (erro) {
        console.warn("Não foi possível carregar as categorias.");
    }
}

function salvarCategorias() {
    const dados = {};

    for (const categoria in intencoes) {
        dados[categoria] = intencoes[categoria].frases;
    }

    localStorage.setItem(
        CHAVE_CATEGORIAS,
        JSON.stringify(dados)
    );
}

// 9. CONTEXTO

function carregarContexto() {
    try {
        const contexto = JSON.parse(
            localStorage.getItem(CHAVE_CONTEXTO)
        );

        if (contexto && typeof contexto === "object") {
            ultimoAssunto = contexto.ultimoAssunto || null;
            perguntaPendente = contexto.perguntaPendente || null;
            fraseParaCategorizar =
                contexto.fraseParaCategorizar || null;
        }
    } catch (erro) {
        localStorage.removeItem(CHAVE_CONTEXTO);
    }
}

function salvarContexto() {
    localStorage.setItem(
        CHAVE_CONTEXTO,
        JSON.stringify({
            ultimoAssunto: ultimoAssunto,
            perguntaPendente: perguntaPendente,
            fraseParaCategorizar: fraseParaCategorizar
        })
    );
}

// 10. EXTRAIR PALAVRAS IMPORTANTES

function extrairPalavras(texto) {
    const ignoradas = [
        "a", "o", "as", "os",
        "de", "do", "da", "dos", "das",
        "um", "uma", "uns", "umas",
        "e", "ou", "que", "qual",
        "como", "por", "para", "com",
        "me", "te", "se", "voce",
        "eu", "meu", "minha"
    ];

    return [
        ...new Set(
            processarMensagem(texto)
                .split(" ")
                .filter(function(palavra) {
                    return palavra.length > 1 &&
                        !ignoradas.includes(palavra);
                })
        )
    ];
}

// 11. CALCULAR SIMILARIDADE

function calcularSemelhanca(frase1, frase2) {
    const palavras1 = extrairPalavras(frase1);
    const palavras2 = extrairPalavras(frase2);

    if (
        palavras1.length === 0 ||
        palavras2.length === 0
    ) {
        return 0;
    }

    let iguais = 0;

    palavras1.forEach(function(palavra) {
        if (palavras2.includes(palavra)) {
            iguais++;
        }
    });

    const total = new Set([
        ...palavras1,
        ...palavras2
    ]).size;

    return iguais / total;
}

// 12. RECONHECER CATEGORIAS

function reconhecerIntencao(pergunta) {
    const normalizada = processarMensagem(pergunta);

    // Primeiro, procurar correspondência exata

    for (const nome in intencoes) {
        const frases = intencoes[nome].frases;

        if (frases.includes(normalizada)) {
            return nome;
        }
    }

    // Depois, procurar semelhanças entre frases maiores

    let melhorIntencao = null;
    let maiorPontuacao = 0;

    for (const nome in intencoes) {
        for (const frase of intencoes[nome].frases) {
            const palavrasPergunta = extrairPalavras(normalizada);
            const palavrasFrase = extrairPalavras(frase);

            // Evita correspondências acidentais de uma palavra

            if (
                palavrasPergunta.length < 2 ||
                palavrasFrase.length < 2
            ) {
                continue;
            }

            const pontuacao = calcularSemelhanca(
                normalizada,
                frase
            );

            if (pontuacao > maiorPontuacao) {
                maiorPontuacao = pontuacao;
                melhorIntencao = nome;
            }
        }
    }

    if (maiorPontuacao >= 0.75) {
        return melhorIntencao;
    }

    return null;
}

// 13. GERAR RESPOSTAS

function gerarResposta(texto) {
    const pergunta = processarMensagem(texto);

    // Respostas exatas têm prioridade

    const banco = {
        ...respostasIniciais,
        ...respostasAprendidas
    };

    if (banco[pergunta]) {
        return banco[pergunta];
    }

    // Procurar uma categoria

    const intencao = reconhecerIntencao(pergunta);

    if (intencao !== null) {
        return intencoes[intencao].resposta;
    }

    // Procurar semelhança no banco de respostas

    let melhorResposta = null;
    let maiorPontuacao = 0;

    for (const chave in banco) {
        const pontuacao = calcularSemelhanca(
            pergunta,
            chave
        );

        if (pontuacao > maiorPontuacao) {
            maiorPontuacao = pontuacao;
            melhorResposta = banco[chave];
        }
    }

    if (maiorPontuacao >= 0.75) {
        return melhorResposta;
    }

    return null;
}

// 14. ENSINAR UMA CATEGORIA

function ensinarCategoria(categoria) {
    const nome = processarMensagem(categoria);

    if (!intencoes[nome]) {
        return false;
    }

    if (!fraseParaCategorizar) {
        return false;
    }

    const frase = processarMensagem(fraseParaCategorizar);

    if (!intencoes[nome].frases.includes(frase)) {
        intencoes[nome].frases.push(frase);
    }

    salvarCategorias();

    fraseParaCategorizar = null;
    salvarContexto();

    return true;
}

// 15. CONTEXTO DA CONVERSA

function mensagemDeContexto(texto) {
    const palavras = [
        "dela", "dele", "dessa", "desse",
        "ela", "ele", "essa", "esse", "isso"
    ];

    return palavras.some(function(palavra) {
        return texto.split(" ").includes(palavra);
    });
}

function resolverContexto(texto) {
    const substituicoes = {
        "dela": "de " + ultimoAssunto,
        "dele": "de " + ultimoAssunto,
        "dessa": "de " + ultimoAssunto,
        "desse": "de " + ultimoAssunto,
        "ela": ultimoAssunto,
        "ele": ultimoAssunto,
        "essa": ultimoAssunto,
        "esse": ultimoAssunto,
        "isso": ultimoAssunto
    };

    return texto.replace(
        /\b(dela|dele|dessa|desse|ela|ele|essa|esse|isso)\b/g,
        function(palavra) {
            return substituicoes[palavra];
        }
    );
}

// 16. PROCESSAR CONVERSA

function processarConversa(texto) {
    let pergunta = processarMensagem(texto);

    // Alterar personalidade

    const mudanca = alterarPersonalidade(texto);

    if (mudanca !== null) {
        salvarContexto();
        return mudanca;
    }

    // Se HenryAI estiver esperando uma categoria

    if (fraseParaCategorizar !== null) {
        if (ensinarCategoria(pergunta)) {
            return "Aprendi uma nova frase na categoria " +
                pergunta + "! Agora vou associá-la à resposta dessa categoria.";
        }

        const categoriasDisponiveis =
            Object.keys(intencoes).join(", ");

        return "Não reconheci essa categoria. Escolha uma destas: " +
            categoriasDisponiveis +
            ". A frase continua aguardando.";
    }

    // Compatibilidade com perguntas pendentes da versão 4.1

    if (perguntaPendente !== null) {
        respostasAprendidas[perguntaPendente] = texto;

        salvarMemoria();

        perguntaPendente = null;
        salvarContexto();

        return "Aprendi! Salvei essa resposta na minha memória.";
    }

    // Resolver referências

    if (
        ultimoAssunto !== null &&
        mensagemDeContexto(pergunta)
    ) {
        pergunta = resolverContexto(pergunta);
    }

    // Procurar resposta

    const resposta = gerarResposta(pergunta);

    if (resposta !== null) {
        if (
            !["ola", "oi", "obrigado", "tchau"].includes(pergunta)
        ) {
            ultimoAssunto = processarMensagem(resposta);
        }

        salvarContexto();

        return aplicarPersonalidade(resposta);
    }

    // Pergunta desconhecida: iniciar aprendizado por categoria

    fraseParaCategorizar = pergunta;
    salvarContexto();

    const categoriasDisponiveis =
        Object.keys(intencoes).join(", ");

    return aplicarPersonalidade(
        "Ainda não conheço essa frase. Em qual categoria ela se encaixa?\n\n" +
        categoriasDisponiveis +
        "\n\nEscolha uma categoria para me ensinar!"
    );
}

// 17. HISTÓRICO

function criarMensagem(texto, tipo) {
    const mensagem = document.createElement("div");

    mensagem.className = "mensagem " + tipo;
    mensagem.textContent = texto;

    chat.appendChild(mensagem);
    chat.scrollTop = chat.scrollHeight;
}

function salvarHistorico() {
    const mensagens = [];

    chat.querySelectorAll(
        ".mensagem.usuario, .mensagem.henry"
    ).forEach(function(elemento) {
        mensagens.push({
            texto: elemento.textContent,
            tipo: elemento.classList.contains("usuario")
                ? "usuario"
                : "henry"
        });
    });

    localStorage.setItem(
        CHAVE_HISTORICO,
        JSON.stringify(mensagens)
    );
}

function carregarHistorico() {
    const historico = localStorage.getItem(CHAVE_HISTORICO);

    if (!historico) return;

    try {
        const mensagens = JSON.parse(historico);

        if (!Array.isArray(mensagens)) {
            throw new Error("Histórico inválido");
        }

        chat.innerHTML = "";

        mensagens.forEach(function(mensagem) {
            if (
                typeof mensagem.texto === "string" &&
                ["usuario", "henry"].includes(mensagem.tipo)
            ) {
                criarMensagem(
                    mensagem.texto,
                    mensagem.tipo
                );
            }
        });
    } catch (erro) {
        localStorage.removeItem(CHAVE_HISTORICO);
    }
}

// 18. ENVIAR MENSAGEM

function enviarMensagem() {
    const texto = campo.value.trim();

    if (texto === "") return;

    criarMensagem(texto, "usuario");

    campo.value = "";

    salvarHistorico();

    const digitando = document.createElement("div");

    digitando.className = "mensagem henry";
    digitando.textContent = "HenryAI está digitando...";

    chat.appendChild(digitando);
    chat.scrollTop = chat.scrollHeight;

    setTimeout(function() {
        digitando.remove();

        const resposta = processarConversa(texto);

        criarMensagem(resposta, "henry");

        salvarHistorico();
    }, 700);
}

// 19. TECLA ENTER

campo.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        enviarMensagem();
    }
});

// 20. INICIALIZAÇÃO

carregarCategorias();
carregarHistorico();
carregarContexto();