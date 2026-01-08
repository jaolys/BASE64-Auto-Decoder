// Regex para encontrar possíveis strings Base64
const base64Regex = /\b[A-Za-z0-9+/]{12,}={0,2}\b/g;
let observer = null; // Variável global para controlar o vigilante

function isPrintable(str) {
    return /^[\x20-\x7E]*$/.test(str);
}

function processTextNode(node) {
    // Verificações básicas
    if (!node.nodeValue || !base64Regex.test(node.nodeValue)) return;
    
    // Se já estiver processado ou for filho de um elemento processado, IGNORA
    if (node.parentNode && (
        node.parentNode.classList.contains('b64-decoded') || 
        node.parentNode.closest('.b64-decoded') ||
        node.parentNode.hasAttribute('data-b64-processed') // Nova proteção extra
    )) return;

    const text = node.nodeValue;
    const fragment = document.createDocumentFragment();
    let lastIndex = 0;
    let match;
    base64Regex.lastIndex = 0;
    let found = false;

    while ((match = base64Regex.exec(text)) !== null) {
        const originalString = match[0];
        try {
            const decoded = atob(originalString);
            
            if (isPrintable(decoded) && decoded.length > 3) {
                found = true;
                
                // Texto anterior
                fragment.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
                
                // Texto Original
                fragment.appendChild(document.createTextNode(originalString));
                
                // CRIA O ELEMENTO DECODIFICADO
                const isUrl = decoded.startsWith('http://') || decoded.startsWith('https://');
                let newElement;

                if (isUrl) {
                    newElement = document.createElement("a");
                    newElement.href = decoded;
                    newElement.target = "_blank";
                    newElement.textContent = `🔗 ${decoded}`;
                } else {
                    newElement = document.createElement("span");
                    newElement.textContent = `🔓 ${decoded}`;
                    newElement.onclick = function(e) {
                        e.preventDefault();
                        e.stopPropagation();
                        navigator.clipboard.writeText(decoded);
                        const original = this.textContent;
                        this.textContent = "Copiado!";
                        setTimeout(() => this.textContent = original, 1000);
                    };
                }
                
                // Aplica classes e estilos comuns
                newElement.className = "b64-decoded";
                newElement.title = isUrl ? "Abrir Link" : "Copiar";
                if(isUrl) newElement.onclick = (e) => e.stopPropagation();

                fragment.appendChild(newElement);
                lastIndex = base64Regex.lastIndex;
            }
        } catch (e) { continue; }
    }

    if (found) {
        fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
        if (node.parentNode) {
            // Marca o pai para garantir que não vamos processar de novo
            node.parentNode.setAttribute('data-b64-processed', 'true');
            node.parentNode.replaceChild(fragment, node);
        }
    }
}

function walkDOM(root) {
    const treeWalker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_TEXT,
        {
            acceptNode: function(node) {
                const parent = node.parentNode;
                if (!parent) return NodeFilter.FILTER_REJECT;
                
                const tag = parent.tagName;
                // Lista negra de tags para ignorar (Melhora performance)
                if (['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'NOSCRIPT', 'A', 'CODE', 'PRE', 'SVG', 'PATH'].includes(tag)) {
                    return NodeFilter.FILTER_REJECT;
                }
                // Ignora nossos próprios elementos
                if (parent.classList.contains('b64-decoded') || parent.closest('.b64-decoded')) {
                    return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_ACCEPT;
            }
        }
    );

    while(treeWalker.nextNode()) {
        processTextNode(treeWalker.currentNode);
    }
}

// Inicialização segura
chrome.storage.sync.get(['enabled'], (result) => {
    if (result.enabled !== false) {
        
        // 1. Executa na página carregada
        walkDOM(document.body);

        // 2. Configura o Vigilante com a técnica "PAUSE/RESUME"
        observer = new MutationObserver((mutations) => {
            // --- PASSO CRUCIAL: DESLIGA O VIGILANTE ---
            // Isso impede que as alterações que faremos agora disparem o vigilante de novo (Loop Infinito)
            observer.disconnect();

            try {
                mutations.forEach((mutation) => {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === 1) { // Elemento HTML
                            // Ignora se for o elemento que acabamos de criar
                            if (!node.classList.contains('b64-decoded')) {
                                walkDOM(node);
                            }
                        } else if (node.nodeType === 3) { // Texto
                            processTextNode(node);
                        }
                    });
                });
            } catch (err) {
                console.error("AutoBase64 Error:", err);
            }

            // --- PASSO FINAL: LIGA O VIGILANTE DE VOLTA ---
            // Agora que terminamos, ele volta a vigiar o site para novas cargas do Reddit
            observer.observe(document.body, { childList: true, subtree: true });
        });

        observer.observe(document.body, { childList: true, subtree: true });
    }
});