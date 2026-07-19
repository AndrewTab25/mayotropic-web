/* ============================================================
   chatbot.js  — Chatbot interactivo de Mayotropic
   Responde dudas sobre productos, precios, presentaciones, etc.
   ============================================================ */
(function () {
  'use strict';

  // Base de conocimiento
  const knowledge = [
    { kw: ['hola','hi','hello','buenas','buenos dias','buenas tardes'], a: '¡Hola! Soy el asistente de Mayotropic. Puedo ayudarte con información sobre nuestros productos: mayonesa, salsas y presentaciones. ¿Qué quieres saber?' },
    { kw: ['producto','productos','que venden','que tienen'], a: 'Tenemos 6 productos:\n1. Mayonesa 175g\n2. Mayonesa 445g\n3. Mayonesa 900g\n4. Bolsa de Mayonesa 3.35kg\n5. Salsa de Tomate 3.35kg\n6. Galón JJ ROCA 3.5kg\n¿Sobre cuál quieres saber más?' },
    { kw: ['175','175g','pequeña','pequena','chica'], a: 'Mayonesa 175g — nuestra presentación más pequeña, ideal para uso personal o familiar. Sabor cremoso y textura suave.' },
    { kw: ['445','445g','mediana'], a: 'Mayonesa 445g — presentación mediana, perfecta para familias. Buena relación calidad-precio.' },
    { kw: ['900','900g','grande'], a: 'Mayonesa 900g — presentación grande, ideal para restaurantes o familias grandes.' },
    { kw: ['bolsa','mayonesa 3.35','bolsa de mayonesa','doypack','3.35'], a: 'Bolsa de Mayonesa 3.35kg — presentación en bolsa doypack, ideal para uso comercial o restaurantes. Formato económico.' },
    { kw: ['tomate','salsa','salsa de tomate','3.35 kg','3.35kg tomate'], a: 'Salsa de Tomate 3.35kg — presentación en bolsa doypack, salsa de tomate de calidad. Ideal para restaurantes y uso comercial.' },
    { kw: ['galon','galón','jj','roca','j.j','3.5 kg','3.5kg','bidon'], a: 'Galón JJ ROCA 3.5kg — presentación en galón, pensada para uso institucional y comercial. La mejor opción para grandes volúmenes.' },
    { kw: ['precio','costo','cuanto cuesta','cuanto vale','valor'], a: 'Los precios varían según la presentación y la región. Te recomendamos contactarnos directamente por Instagram o TikTok: @Mayotropicoriginal para una cotización personalizada.' },
    { kw: ['donde comprar','donde conseguir','disponible','tienda','supermercado'], a: 'Puedes contactarnos por Instagram o TikTok (@Mayotropicoriginal) para conocer los puntos de venta disponibles en tu zona.' },
    { kw: ['contacto','contactar','telefono','email','correo','whatsapp'], a: 'Puedes contactarnos por:\n📸 Instagram: @Mayotropicoriginal\n🎵 TikTok: @Mayotropicoriginal\nEstamos para ayudarte!' },
    { kw: ['instagram','redes','redes sociales','tiktok','social'], a: 'Síguenos en nuestras redes sociales:\n📸 Instagram: @Mayotropicoriginal\n🎵 TikTok: @Mayotropicoriginal' },
    { kw: ['ingredientes','que tiene','que lleva','composicion'], a: 'Nuestras salsas están hechas con ingredientes de calidad. Para información detallada sobre ingredientes de cada producto, contáctanos en @Mayotropicoriginal.' },
    { kw: ['mayonesa','que es'], a: 'La mayonesa Mayotropic es una salsa cremosa de textura suave, elaborada con ingredientes de calidad. Disponible en 3 tamaños: 175g, 445g y 900g, además de la bolsa de 3.35kg.' },
    { kw: ['gracias','thank','ok','perfecto','genial'], a: '¡De nada! Si tienes más preguntas, aquí estoy. También puedes seguirnos en @Mayotropicoriginal.' },
    { kw: ['quien eres','que eres','bot','asistente'], a: 'Soy el asistente virtual de Mayotropic. Estoy aquí para resolver tus dudas sobre nuestros productos de mayonesa y salsas.' },
  ];

  const fallback = 'No estoy seguro de entender tu pregunta. Puedo ayudarte con:\n• Información de productos\n• Presentaciones y tamaños\n• Contacto y redes sociales\nPrueba preguntándome algo como "¿qué productos tienen?" o "¿dónde los consigo?"';

  function findAnswer(text) {
    const t = text.toLowerCase().trim();
    for (const entry of knowledge) {
      for (const k of entry.kw) {
        if (t.includes(k)) return entry.a;
      }
    }
    return fallback;
  }

  // Crear UI del chatbot
  function createChatbot() {
    // Boton flotante
    const toggle = document.createElement('button');
    toggle.className = 'chatbot-toggle';
    toggle.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12c0 1.54.36 2.99.97 4.29L2 22l5.71-.97C9.01 21.64 10.46 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2zm0 18c-1.3 0-2.57-.2-3.76-.57l-.27-.08-3.5.6.6-3.5-.08-.27C4.2 14.57 4 13.3 4 12c0-4.41 3.59-8 8-8s8 3.59 8 8-3.59 8-8 8zm5-9.5c0 .28-.22.5-.5.5H7.5c-.28 0-.5-.22-.5-.5s.22-.5.5-.5h9c.28 0 .5.22.5.5zm-2 3c0 .28-.22.5-.5.5h-7c-.28 0-.5-.22-.5-.5s.22-.5.5-.5h7c.28 0 .5.22.5.5z"/></svg>';
    toggle.setAttribute('aria-label', 'Abrir chat');
    document.body.appendChild(toggle);

    // Ventana del chat
    const chat = document.createElement('div');
    chat.className = 'chatbot-window';
    chat.innerHTML = `
      <div class="chatbot-header">
        <div class="chatbot-title">
          <span class="chatbot-avatar"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/></svg></span>
          <span>Mayo Asistente</span>
        </div>
        <button class="chatbot-close" aria-label="Cerrar">&times;</button>
      </div>
      <div class="chatbot-messages" id="chatbot-messages">
        <div class="chatbot-msg bot">¡Hola! Soy el asistente de Mayotropic. Puedo ayudarte con información sobre nuestros productos. ¿Qué quieres saber?</div>
      </div>
      <div class="chatbot-input-area">
        <input type="text" class="chatbot-input" placeholder="Escribe tu pregunta..." />
        <button class="chatbot-send" aria-label="Enviar">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M2 21l21-9L2 3v7l15 2-15 2v7z"/></svg>
        </button>
      </div>
    `;
    document.body.appendChild(chat);

    const messages = chat.querySelector('#chatbot-messages');
    const input = chat.querySelector('.chatbot-input');
    const sendBtn = chat.querySelector('.chatbot-send');
    const closeBtn = chat.querySelector('.chatbot-close');

    function addMessage(text, isBot) {
      const msg = document.createElement('div');
      msg.className = 'chatbot-msg ' + (isBot ? 'bot' : 'user');
      msg.textContent = text;
      messages.appendChild(msg);
      messages.scrollTop = messages.scrollHeight;
    }

    function sendMessage() {
      const text = input.value.trim();
      if (!text) return;
      addMessage(text, false);
      input.value = '';
      // Simular "escribiendo..."
      setTimeout(() => {
        addMessage(findAnswer(text), true);
      }, 500);
    }

    toggle.addEventListener('click', () => {
      chat.classList.toggle('open');
      toggle.classList.toggle('hidden');
      if (chat.classList.contains('open')) input.focus();
    });
    closeBtn.addEventListener('click', () => {
      chat.classList.remove('open');
      toggle.classList.remove('hidden');
    });
    sendBtn.addEventListener('click', sendMessage);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') sendMessage();
    });
  }

  // Inicializar cuando el DOM este listo
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createChatbot);
  } else {
    createChatbot();
  }
})();
