// Dados iniciais
let products = [];
let stores = [];
let queuePosition = 0;
let queueWaitTime = 0;
let isInQueue = false;

// Carregar dados do localStorage
function loadData() {
    const savedProducts = localStorage.getItem('compracerta_products');
    const savedStores = localStorage.getItem('compracerta_stores');
    
    if (savedProducts) {
        products = JSON.parse(savedProducts);
        renderProducts();
    }
    
    if (savedStores) {
        stores = JSON.parse(savedStores);
        renderStores();
        updateStoreSelect();
    }
}

// Salvar dados no localStorage
function saveData() {
    localStorage.setItem('compracerta_products', JSON.stringify(products));
    localStorage.setItem('compracerta_stores', JSON.stringify(stores));
}

// Scroll para seção
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

// Adicionar produto
function addProduct() {
    const productName = document.getElementById('productName').value;
    const productCategory = document.getElementById('productCategory').value;
    const productQuantity = parseInt(document.getElementById('productQuantity').value);
    
    if (!productName || !productCategory || !productQuantity) {
        showNotification('Preencha todos os campos', 'error');
        return;
    }
    
    const product = {
        id: Date.now(),
        name: productName,
        category: productCategory,
        minQuantity: productQuantity,
        addedAt: new Date().toISOString()
    };
    
    products.push(product);
    saveData();
    renderProducts();
    
    // Limpar campos
    document.getElementById('productName').value = '';
    document.getElementById('productCategory').value = '';
    document.getElementById('productQuantity').value = '';
    
    showNotification('Produto adicionado com sucesso!');
}

// Renderizar produtos
function renderProducts() {
    const productsList = document.getElementById('productsList');
    
    if (products.length === 0) {
        productsList.innerHTML = `
            <div class="empty-state">
                <p style="text-align: center; color: #4a5568; grid-column: 1/-1;">
                    Nenhum produto cadastrado ainda. Adicione seus produtos favoritos!
                </p>
            </div>
        `;
        return;
    }
    
    productsList.innerHTML = products.map(product => `
        <div class="product-card">
            <h3>${product.name}</h3>
            <p><strong>Categoria:</strong> ${product.category}</p>
            <p><strong>Quantidade mínima:</strong> ${product.minQuantity}</p>
            <span class="category">${product.category}</span>
            <div class="actions">
                <button class="btn btn-danger" onclick="deleteProduct(${product.id})">
                    Excluir
                </button>
            </div>
        </div>
    `).join('');
}

// Deletar produto
function deleteProduct(productId) {
    if (confirm('Tem certeza que deseja excluir este produto?')) {
        products = products.filter(product => product.id !== productId);
        saveData();
        renderProducts();
        showNotification('Produto excluído com sucesso!');
    }
}

// Adicionar loja
function addStore() {
    const storeName = document.getElementById('storeName').value;
    const storeAddress = document.getElementById('storeAddress').value;
    const storePhone = document.getElementById('storePhone').value;
    const storeStatus = document.getElementById('storeStatus').value;
    
    if (!storeName || !storeAddress) {
        showNotification('Preencha pelo menos o nome e endereço da loja', 'error');
        return;
    }
    
    const store = {
        id: Date.now(),
        name: storeName,
        address: storeAddress,
        phone: storePhone,
        status: storeStatus,
        addedAt: new Date().toISOString()
    };
    
    stores.push(store);
    saveData();
    renderStores();
    updateStoreSelect();
    
    // Limpar campos
    document.getElementById('storeName').value = '';
    document.getElementById('storeAddress').value = '';
    document.getElementById('storePhone').value = '';
    document.getElementById('storeStatus').value = 'aberto';
    
    showNotification('Loja adicionada com sucesso!');
}

// Renderizar lojas
function renderStores() {
    const storesList = document.getElementById('storesList');
    
    if (stores.length === 0) {
        storesList.innerHTML = `
            <div class="empty-state">
                <p style="text-align: center; color: #4a5568; grid-column: 1/-1;">
                    Nenhuma loja cadastrada ainda. Adicione suas lojas favoritas!
                </p>
            </div>
        `;
        return;
    }
    
    storesList.innerHTML = stores.map(store => `
        <div class="store-card">
            <h3>${store.name}</h3>
            <p><strong>Endereço:</strong> ${store.address}</p>
            ${store.phone ? `<p><strong>Telefone:</strong> ${store.phone}</p>` : ''}
            <span class="status ${store.status}">
                ${store.status === 'aberto' ? 'Aberto' : 'Fechado'}
            </span>
            <div class="actions">
                <button class="btn btn-primary" onclick="toggleAlert(${store.id})">
                    ${isAlertEnabled(store.id) ? 'Desativar Alerta' : 'Ativar Alerta'}
                </button>
                <button class="btn btn-danger" onclick="deleteStore(${store.id})">
                    Excluir
                </button>
            </div>
        </div>
    `).join('');
}

// Deletar loja
function deleteStore(storeId) {
    if (confirm('Tem certeza que deseja excluir esta loja?')) {
        stores = stores.filter(store => store.id !== storeId);
        saveData();
        renderStores();
        updateStoreSelect();
        showNotification('Loja excluída com sucesso!');
    }
}

// Atualizar select de lojas para fila
function updateStoreSelect() {
    const select = document.getElementById('queueStore');
    const openStores = stores.filter(store => store.status === 'aberto');
    
    select.innerHTML = '<option value="">Selecione uma loja</option>' +
        openStores.map(store => `
            <option value="${store.id}">${store.name}</option>
        `).join('');
}

// Entrar na fila
function joinQueue() {
    const storeId = document.getElementById('queueStore').value;
    const productName = document.getElementById('queueProduct').value;
    const quantity = parseInt(document.getElementById('queueQuantity').value);
    
    if (!storeId || !productName || !quantity) {
        showNotification('Preencha todos os campos', 'error');
        return;
    }
    
    if (isInQueue) {
        showNotification('Você já está na fila', 'error');
        return;
    }
    
    isInQueue = true;
    queuePosition = Math.floor(Math.random() * 10) + 1;
    queueWaitTime = queuePosition * 2;
    
    document.getElementById('queuePosition').textContent = `Posição: ${queuePosition}`;
    document.getElementById('queueWaitTime').textContent = `Tempo estimado: ${queueWaitTime} minutos`;
    document.getElementById('leaveQueueBtn').disabled = false;
    
    showNotification('Você entrou na fila!');
    
    // Simular progresso na fila
    const queueInterval = setInterval(() => {
        if (queuePosition > 1) {
            queuePosition--;
            queueWaitTime = queuePosition * 2;
            document.getElementById('queuePosition').textContent = `Posição: ${queuePosition}`;
            document.getElementById('queueWaitTime').textContent = `Tempo estimado: ${queueWaitTime} minutos`;
        } else if (queuePosition === 1) {
            clearInterval(queueInterval);
            setTimeout(() => {
                showNotification('Seu pedido está pronto para retirada!');
            }, 2000);
        }
    }, 3000);
}

// Sair da fila
function leaveQueue() {
    if (confirm('Tem certeza que deseja sair da fila?')) {
        isInQueue = false;
        queuePosition = 0;
        queueWaitTime = 0;
        
        document.getElementById('queuePosition').textContent = 'Posição: 0';
        document.getElementById('queueWaitTime').textContent = 'Tempo estimado: 0 minutos';
        document.getElementById('leaveQueueBtn').disabled = true;
        
        showNotification('Você saiu da fila');
    }
}

// Toggle de alerta para loja
function toggleAlert(storeId) {
    const store = stores.find(s => s.id === storeId);
    if (!store) return;
    
    const alerts = JSON.parse(localStorage.getItem('compracerta_alerts')) || [];
    const alertIndex = alerts.indexOf(storeId);
    
    if (alertIndex > -1) {
        alerts.splice(alertIndex, 1);
        showNotification('Alerta desativado');
    } else {
        alerts.push(storeId);
        showNotification(`Alerta ativado para ${store.name}`);
    }
    
    localStorage.setItem('compracerta_alerts', JSON.stringify(alerts));
    renderStores();
}

// Verificar se alerta está ativado
function isAlertEnabled(storeId) {
    const alerts = JSON.parse(localStorage.getItem('compracerta_alerts')) || [];
    return alerts.includes(storeId);
}

// Mostrar notificação
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Mudar status da loja
function changeStoreStatus(storeId, newStatus) {
    const store = stores.find(s => s.id === storeId);
    if (!store) return;
    
    store.status = newStatus;
    saveData();
    renderStores();
    updateStoreSelect();
    
    // Notificar usuários com alerta ativado
    if (newStatus === 'aberto' && isAlertEnabled(storeId)) {
        showNotification(`${store.name} está aberto!`);
    }
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    
    // Adicionar evento de scroll para nav
    window.addEventListener('scroll', () => {
        const sections = document.querySelectorAll('section');
        const navLinks = document.querySelectorAll('.nav-link');
        
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= sectionTop - 200) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
});