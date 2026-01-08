document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('toggleBtn');

    // 1. Ler o estado atual salvo (padrão é true/ligado)
    chrome.storage.sync.get(['enabled'], (result) => {
        const isEnabled = result.enabled !== false; // Se for undefined, considera true
        updateButton(isEnabled);
    });

    // 2. Ao clicar, inverter o estado
    btn.addEventListener('click', () => {
        chrome.storage.sync.get(['enabled'], (result) => {
            const currentState = result.enabled !== false;
            const newState = !currentState;

            // Salva o novo estado
            chrome.storage.sync.set({ enabled: newState }, () => {
                updateButton(newState);
                
                // Recarrega a aba ativa para aplicar (ou remover) as mudanças imediatamente
                chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
                    if(tabs[0]) chrome.tabs.reload(tabs[0].id);
                });
            });
        });
    });

    function updateButton(isOn) {
        btn.textContent = isOn ? "LIGADO" : "DESLIGADO";
        if (isOn) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    }
});