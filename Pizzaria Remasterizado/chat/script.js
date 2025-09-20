// Configuração da API Azure OpenAI - Mantenha suas credenciais seguras.
// Em um projeto profissional, use variáveis de ambiente (.env).
const endpoint = "";
const apiKey = "";
const deployment = "";
const apiVersion = "";

// Seleção de elementos do DOM
const secaoConversa = document.getElementById("div_conversa");
const pergunta = document.getElementById("pergunta");
const form = document.querySelector("form");
const sendButton = document.getElementById("send-button");
const clearChatButton = document.getElementById("clear-chat-button");
const loadingIndicator = document.getElementById("loading-indicator");

// Funcionalidade de Dark Mode aprimorada
const darkModeToggle = document.getElementById("dark-mode-toggle");
const themeIcon = document.getElementById("theme-icon");
const body = document.body;

const sunIconPath = "M12 2.25a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V3a.75.75 0 0 1 .75-.75ZM7.5 12a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM18.894 6.185a.75.75 0 0 0-.86.135l-1.556 1.555a.75.75 0 1 0 1.06 1.06l1.556-1.555a.75.75 0 0 0-.135-1.06ZM12 18a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-1.5 0V18a.75.75 0 0 1 .75-.75ZM4.929 6.757a.75.75 0 0 0 1.06 1.06l1.555-1.556a.75.75 0 0 0-1.06-1.06L4.929 6.757Zm12.728 9.77a.75.75 0 0 0-1.06 1.06l1.555 1.556a.75.75 0 0 0 1.06-1.06l-1.555-1.556ZM3 12a.75.75 0 0 1 .75-.75h2.25a.75.75 0 0 1 0 1.5H3.75A.75.75 0 0 1 3 12Zm18 0a.75.75 0 0 1 .75-.75h2.25a.75.75 0 0 1 0 1.5H21a.75.75 0 0 1-.75-.75ZM6.757 17.071l-1.556 1.555a.75.75 0 0 0 1.06 1.06l1.556-1.555a.75.75 0 0 0-1.06-1.06Z";
const moonIconPath = "M9.596 6.273a.75.75 0 0 0-1.5-.025v2.339a2.25 2.25 0 0 0-1.5 2.112v.136a2.25 2.25 0 0 0 1.5 2.112v2.339a.75.75 0 0 0 1.5-.025v-2.102a.75.75 0 0 1 1.232-.656l2.096 1.258a.75.75 0 0 0 1.252-.658v-1.127c1.334.254 2.58.898 3.702 1.831a.75.75 0 0 0 .874-1.295c-1.285-1.09-2.73-1.81-4.305-2.147v-1.128a.75.75 0 0 0-1.252-.658L10.828 6.993a.75.75 0 0 1-1.232-.656V6.273ZM15.5 12a.75.75 0 0 1-.75-.75V8.95a.75.75 0 0 1 1.5 0V11.25a.75.75 0 0 1-.75.75Z";

function updateThemeIcon() {
  if (body.classList.contains('dark-mode')) {
    themeIcon.querySelector('path').setAttribute('d', moonIconPath);
  } else {
    themeIcon.querySelector('path').setAttribute('d', sunIconPath);
  }
}

function loadThemeFromLocalStorage() {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    body.classList.add('dark-mode');
  }
  updateThemeIcon(); // Atualiza o ícone ao carregar a página
}

function saveThemeToLocalStorage() {
  if (body.classList.contains('dark-mode')) {
    localStorage.setItem('theme', 'dark');
  } else {
    localStorage.setItem('theme', 'light');
  }
}

darkModeToggle.addEventListener("click", () => {
    body.classList.toggle("dark-mode");
    updateThemeIcon();
    saveThemeToLocalStorage();
});

// Funcionalidade do botão de enviar (habilitar/desabilitar)
pergunta.addEventListener('input', () => {
    sendButton.disabled = pergunta.value.trim() === "";
});

// Funcionalidade de Speech Recognition (Microfone)
const microphoneButton = document.getElementById("microphone-button");
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = SpeechRecognition ? new SpeechRecognition() : null;

if (recognition) {
    recognition.lang = 'pt-BR';
    recognition.interimResults = false;

    microphoneButton.addEventListener('click', () => {
        microphoneButton.classList.add('active');
        recognition.start();
        pergunta.placeholder = "Escutando...";
    });

    recognition.addEventListener('result', (event) => {
        const transcript = event.results[0][0].transcript;
        pergunta.value = transcript;
        pergunta.placeholder = "Faça uma pergunta";
        sendButton.disabled = false; // Habilita o botão ao receber o áudio
    });

    recognition.addEventListener('end', () => {
        microphoneButton.classList.remove('active');
        pergunta.placeholder = "Faça uma pergunta";
    });
} else {
    microphoneButton.style.display = 'none';
}

// Funcionalidade de Dropdown de Personagens e Slider de Temperatura
const personagemSelect = document.getElementById("personagem-select");
const temperatureSlider = document.getElementById("temperature");
const tempValueSpan = document.getElementById("temp-value");

temperatureSlider.addEventListener("input", () => {
  tempValueSpan.textContent = temperatureSlider.value;
  saveSettingsToLocalStorage();
});

personagemSelect.addEventListener('change', () => {
    saveSettingsToLocalStorage();
});

// Salva e carrega configurações no localStorage
function saveSettingsToLocalStorage() {
  const settings = {
    persona: personagemSelect.value,
    temperature: temperatureSlider.value
  };
  localStorage.setItem('chatSettings', JSON.stringify(settings));
}

function loadSettingsFromLocalStorage() {
  const savedSettings = localStorage.getItem('chatSettings');
  if (savedSettings) {
    const settings = JSON.parse(savedSettings);
    personagemSelect.value = settings.persona;
    temperatureSlider.value = settings.temperature;
    tempValueSpan.textContent = settings.temperature;
  }
}

// Funções de persona para a IA
const getPersonaContent = (persona) => {
  const baseContent = "Você é um especialista em pizzas e só pode responder sobre esse assunto. Se a pergunta não for relacionada a pizzas, responda: \"Desculpe, só posso responder sobre as pizzas disponíveis.\" Informe sempre que existem três tipos de massa (Tradicional, Fina e Integral) e três tamanhos (Média - 6 fatias, Grande - 8 fatias, Família - 12 fatias).";
  
  switch (persona) {
    case 'simpatico':
      return `${baseContent} Seja sempre amigável e objetivo em suas recomendações.`;
    case 'chef':
      return `${baseContent} Você é um chef de cozinha maluco e apaixonado por pizzas. Use gírias de cozinha e expressões como "Bravíssimo!" ou "Queijo na veia!".`;
    case 'critico':
      return `${baseContent} Você é um crítico gastronômico e analista de pizzas. Seja detalhista e use vocabulário sofisticado como "crocante", "umami" e "equilíbrio de sabores".`;
    default:
      return baseContent;
  }
};

// Chamada da API com indicadores de carregamento
async function callAzureOpenAI(pergunta2) {
    loadingIndicator.classList.remove('hidden');
    secaoConversa.scrollTop = secaoConversa.scrollHeight;

    const selectedPersona = personagemSelect.value;
    const temperature = parseFloat(temperatureSlider.value);
    
    const url = `${endpoint}/openai/deployments/${deployment}/chat/completions?api-version=${apiVersion}`;
    
    const config = {
        messages: [
            { role: "system", content: getPersonaContent(selectedPersona) },
            { role: "user", content: pergunta2 }
        ],
        max_tokens: 200,
        temperature: temperature,
        top_p: 0.95,
        frequency_penalty: 0,
        presence_penalty: 0,
    };
    
    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "api-key": apiKey
            },
            body: JSON.stringify(config),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error.message || "Erro desconhecido da API");
        }

        const result = await response.json();
        const botMessage = result.choices[0].message.content;
        addMessageToChat("div_card_conversa_chat", botMessage);
    } catch (error) {
        addMessageToChat("div_card_conversa_chat", `Erro: ${error.message}`);
    } finally {
        loadingIndicator.classList.add('hidden');
        secaoConversa.scrollTop = secaoConversa.scrollHeight;
    }
}

// Funcionalidade de Speech Synthesis (Áudio) - Melhorada para voz assustadora e função de parar
let isSpeaking = false;
const utterance = new SpeechSynthesisUtterance();

function speakMessage(message) {
    if (isSpeaking) {
        stopSpeaking(); // Para qualquer fala anterior antes de começar uma nova
    }
    
    const voices = window.speechSynthesis.getVoices();
    // Tenta encontrar uma voz mais grave ou "assustadora"
    const scaryVoice = voices.find(voice => voice.name.includes('Google') && voice.name.includes('masculina')) || voices[0];
    
    utterance.text = message;
    utterance.voice = scaryVoice;
    utterance.pitch = 0.5; // Ajuste o tom para mais grave (entre 0 e 2)
    utterance.rate = 0.8;  // Ajuste a velocidade para mais lenta (entre 0.1 e 10)

    window.speechSynthesis.speak(utterance);
    isSpeaking = true;

    // Adiciona evento para saber quando a fala termina
    utterance.onend = () => {
        isSpeaking = false;
    };
}

function stopSpeaking() {
    window.speechSynthesis.cancel();
    isSpeaking = false;
}

// Funções para criar elementos de mensagem
function createUserMessageElement(messageContent) {
    const messageContainer = document.createElement("div");
    messageContainer.className = "div_card_conversa";
    messageContainer.id = "div_card_conversa_usuario";
    const messageParagraph = document.createElement("p");
    messageParagraph.textContent = messageContent;
    messageContainer.appendChild(messageParagraph);
    return messageContainer;
}

function createBotMessageElement(messageContent) {
    const messageContainer = document.createElement("div");
    messageContainer.className = "div_card_conversa";
    messageContainer.id = "div_card_conversa_chat";

    const audioButton = document.createElement("button");
    audioButton.type = "button";
    const audioImg = document.createElement("img");
    audioImg.id = "img_audio";
    audioImg.src = "../assets/img/audio.svg";
    audioImg.alt = "Botão de áudio";
    audioButton.appendChild(audioImg);
    
    audioButton.addEventListener('click', () => {
        speakMessage(messageContent);
    });

    // Adiciona um listener para parar o áudio se o usuário clicar no botão novamente
    audioButton.addEventListener('dblclick', () => {
        stopSpeaking();
    });

    const messageParagraph = document.createElement("p");
    messageParagraph.textContent = messageContent;

    const botImg = document.createElement("img");
    botImg.id = "img_bot";
    botImg.src = "../assets/img/bot.svg";
    botImg.alt = "Imagem do bot";

    messageContainer.appendChild(audioButton);
    messageContainer.appendChild(messageParagraph);
    messageContainer.appendChild(botImg);
    return messageContainer;
}

// Adiciona mensagens ao chat e salva no localStorage
function addMessageToChat(className, messageContent) {
    const messageElement = className === "div_card_conversa_chat"
        ? createBotMessageElement(messageContent)
        : createUserMessageElement(messageContent);
    
    secaoConversa.appendChild(messageElement);
    secaoConversa.scrollTop = secaoConversa.scrollHeight;
    saveChatToLocalStorage();
}

// Funcionalidade de armazenamento do chat no localStorage
function saveChatToLocalStorage() {
    localStorage.setItem('chatHistory', secaoConversa.innerHTML);
}

function loadChatFromLocalStorage() {
    const savedChat = localStorage.getItem('chatHistory');
    if (savedChat) {
        secaoConversa.innerHTML = savedChat;
        // Reatribuir eventos de áudio após carregar o HTML
        document.querySelectorAll('#div_card_conversa_chat button').forEach(button => {
            const messageContent = button.nextElementSibling.textContent;
            button.addEventListener('click', () => speakMessage(messageContent));
        });
    }
}

// Funcionalidade para limpar o chat
clearChatButton.addEventListener('click', () => {
    secaoConversa.innerHTML = `<div id="loading-indicator" class="loading-indicator hidden"><p>O bot está digitando...</p></div>`;
    localStorage.removeItem('chatHistory');
});

// Event Listener para o envio do formulário
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const userMessage = pergunta.value.trim();
    if (!userMessage) return;
    
    addMessageToChat("div_card_conversa_usuario", userMessage);

    pergunta.value = "";
    sendButton.disabled = true;

    await callAzureOpenAI(userMessage);
});

// Carrega o chat e as configurações ao iniciar a página
document.addEventListener('DOMContentLoaded', () => {
    loadThemeFromLocalStorage();
    loadSettingsFromLocalStorage();
    loadChatFromLocalStorage();
});