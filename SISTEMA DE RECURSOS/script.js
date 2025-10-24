// -----------------------------
// Sistema de Estoque - script.js
// -----------------------------
// funcionalidades:
// - login (simulado)
// - cadastrar produto (codigo, nome, categoria, preco, quantidade)
// - listar produtos em tabela
// - editar preco/quantidade inline
// - excluir produto
// - persistencia em localStorage
// - toasts e log simples
// -----------------------------

// Elementos principais
const formLogin = document.getElementById('formLogin');
const campoUsuario = document.getElementById('campoUsuario');
const campoSenha = document.getElementById('campoSenha');
const btnLogout = document.getElementById('btnLogout');

const secCadastro = document.getElementById('secPesquisa'); // reaproveitado do layout
const formCadastro = document.getElementById('formCadastro');
const secProdutos = document.getElementById('secSolicitar'); // reaproveitado do layout
const tabelaBody = document.querySelector('#tabela-produtos tbody');

const secHistorico = document.getElementById('secHistorico');
const listaLogs = document.getElementById('listaLogs');

const toastEl = document.getElementById('toast');

// estado
let produtos = JSON.parse(localStorage.getItem('produtos')) || [];
let usuarioLogado = null;

// helpers - toast
function showToast(message, type = 'ok', ms = 2500) {
  toastEl.textContent = message;
  toastEl.className = 'toast visivel';
  toastEl.classList.toggle('err', type === 'err');
  toastEl.classList.toggle('warn', type === 'warn');
  toastEl.style.pointerEvents = 'auto';
  setTimeout(() => {
    toastEl.classList.remove('visivel', 'err', 'warn');
    toastEl.style.pointerEvents = 'none';
  }, ms);
}

// helper log
function adicionarLog(text) {
  if (!listaLogs) return;
  const li = document.createElement('li');
  li.textContent = `${new Date().toLocaleString()} — ${text}`;
  listaLogs.prepend(li);
  // manter apenas N logs (por desempenho)
  while (listaLogs.children.length > 20) listaLogs.removeChild(listaLogs.lastChild);
}

// login (simulado)
// aceitamos: usuário "admin" com senha "1234" ou qualquer usuário com senha >= 3 chars
formLogin.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const u = campoUsuario.value.trim();
  const s = campoSenha.value;

  if (!u || s.length < 3) {
    showToast('Usuário ou senha inválidos (senha precisa ter >= 3 caracteres).', 'err');
    return;
  }

  // regra simples: admin/1234 tem permissões administrativas
  usuarioLogado = { username: u, isAdmin: (u === 'admin' && s === '1234') };
  showToast(`Bem-vindo, ${u}!`);
  adicionarLog(`Login: ${u}`);
  postLogin();
});

// logout
function logout() {
  usuarioLogado = null;
  // esconder seções restritas
  secCadastro.hidden = true;
  secProdutos.hidden = true;
  secHistorico.hidden = true;
  btnLogout.style.display = 'none';
  showToast('Você saiu.');
}

// após login, mostrar seções e botão de logout
function postLogin() {
  secCadastro.hidden = false;
  secProdutos.hidden = false;
  secHistorico.hidden = false;
  btnLogout.style.display = 'inline-block';
  // limpar campos
  campoSenha.value = '';
  // renderizar tabela
  carregarProdutos();
  // navegar para seção de cadastro
  location.hash = '#secPesquisa';
}

// persistência
function salvarProdutos() {
  localStorage.setItem('produtos', JSON.stringify(produtos));
}

// carregar tabela
function carregarProdutos(filterText = '', filterCategoria = '') {
  tabelaBody.innerHTML = '';
  const filtroTxt = (filterText || '').toLowerCase();
  const filtroCat = (filterCategoria || '').toLowerCase();

  produtos.forEach((p, i) => {
    // filtros simples
    if (filtroTxt) {
      const ok = (p.nome + ' ' + p.codigo + ' ' + p.categoria).toLowerCase().includes(filtroTxt);
      if (!ok) return;
    }
    if (filtroCat && !p.categoria.toLowerCase().includes(filtroCat)) return;

    const tr = document.createElement('tr');
    // codigo
    const tdCodigo = document.createElement('td');
    tdCodigo.textContent = p.codigo;
    tdCodigo.style.padding = '8px';
    tr.appendChild(tdCodigo);

    // nome
    const tdNome = document.createElement('td');
    tdNome.textContent = p.nome;
    tdNome.style.padding = '8px';
    tr.appendChild(tdNome);

    // categoria
    const tdCategoria = document.createElement('td');
    tdCategoria.textContent = p.categoria;
    tdCategoria.style.padding = '8px';
    tr.appendChild(tdCategoria);

    // preco (editable)
    const tdPreco = document.createElement('td');
    tdPreco.style.padding = '8px';
    tdPreco.style.textAlign = 'right';
    const inputPreco = document.createElement('input');
    inputPreco.type = 'number';
    inputPreco.step = '0.01';
    inputPreco.value = parseFloat(p.preco).toFixed(2);
    inputPreco.style.width = '90px';
    inputPreco.onchange = (e) => {
      const val = parseFloat(e.target.value);
      if (Number.isNaN(val) || val < 0) {
        showToast('Preço inválido', 'err');
        e.target.classList.add('campoInvalido');
        return;
      }
      produtos[i].preco = parseFloat(val);
      salvarProdutos();
      showToast('Preço atualizado');
      adicionarLog(`Preço atualizado: ${p.codigo} → R$ ${produtos[i].preco.toFixed(2)}`);
      e.target.classList.remove('campoInvalido');
    };
    tdPreco.appendChild(inputPreco);
    tr.appendChild(tdPreco);

    // quantidade (editable)
    const tdQtd = document.createElement('td');
    tdQtd.style.padding = '8px';
    tdQtd.style.textAlign = 'right';
    const inputQtd = document.createElement('input');
    inputQtd.type = 'number';
    inputQtd.step = '1';
    inputQtd.value = parseInt(p.quantidade);
    inputQtd.style.width = '80px';
    inputQtd.onchange = (e) => {
      const val = parseInt(e.target.value, 10);
      if (Number.isNaN(val) || val < 0) {
        showToast('Quantidade inválida', 'err');
        e.target.classList.add('campoInvalido');
        return;
      }
      produtos[i].quantidade = val;
      salvarProdutos();
      showToast('Quantidade atualizada');
      adicionarLog(`Quantidade atualizada: ${p.codigo} → ${produtos[i].quantidade}`);
      e.target.classList.remove('campoInvalido');
    };
    tdQtd.appendChild(inputQtd);
    tr.appendChild(tdQtd);

    // acoes
    const tdAcoes = document.createElement('td');
    tdAcoes.style.padding = '8px';
    tdAcoes.style.textAlign = 'center';

    const btnExcluir = document.createElement('button');
    btnExcluir.className = 'botao';
    btnExcluir.textContent = 'Excluir';
    btnExcluir.onclick = () => {
      if (confirm(`Excluir produto ${p.nome} (código ${p.codigo})?`)) {
        produtos.splice(i, 1);
        salvarProdutos();
        carregarProdutos();
        showToast('Produto excluído', 'warn');
        adicionarLog(`Exclusão: ${p.codigo} - ${p.nome}`);
      }
    };
    tdAcoes.appendChild(btnExcluir);

    tr.appendChild(tdAcoes);

    tabelaBody.appendChild(tr);
  });
}

// cadastrar produto
formCadastro.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const codigo = document.getElementById('codigo').value.trim();
  const nome = document.getElementById('nome').value.trim();
  const categoria = document.getElementById('categoria').value.trim();
  const preco = parseFloat(document.getElementById('preco').value);
  const quantidade = parseInt(document.getElementById('quantidade').value, 10);

  if (!codigo || !nome || !categoria || Number.isNaN(preco) || Number.isNaN(quantidade)) {
    showToast('Preencha todos os campos corretamente', 'err');
    return;
  }

  // checar código duplicado
  if (produtos.some(p => p.codigo === codigo)) {
    showToast('Já existe um produto com esse código', 'err');
    return;
  }

  produtos.push({ codigo, nome, categoria, preco, quantidade });
  salvarProdutos();
  carregarProdutos();
  formCadastro.reset();
  showToast('Produto cadastrado com sucesso');
  adicionarLog(`Cadastro: ${codigo} - ${nome}`);
  // navegar para lista
  abrirSecaoProdutos();
});

// utilitários de navegação / filtro
function abrirSecaoProdutos() {
  // garante que o usuário veja a seção de produtos
  secProdutos.hidden = false;
  secCadastro.hidden = false;
  secHistorico.hidden = false;
  location.hash = '#secSolicitar';
  carregarProdutos();
}

function filtrarTabela(texto = null, categoria = null) {
  // chamada pelo formRapido inputs
  carregarProdutos(texto, categoria);
}

// baixar dados de exemplo (opcional) — usado para demonstração se não houver nada
function carregarExemploSeVazio() {
  if (produtos.length === 0) {
    produtos = [
      { codigo: '101', nome: 'Suco Natural', categoria: 'Bebida', preco: 4.50, quantidade: 20 },
      { codigo: '102', nome: 'Pão de Queijo', categoria: 'Lanche', preco: 3.75, quantidade: 30 },
      { codigo: '103', nome: 'Bala', categoria: 'Doce', preco: 0.50, quantidade: 200 },
    ];
    salvarProdutos();
  }
}

// inicialização
(function init() {
  // carregar exemplo para demo (remove se não quiser)
  carregarExemploSeVazio();
  // inicialmente esconder seções que exigem login
  secCadastro.hidden = true;
  secProdutos.hidden = true;
  secHistorico.hidden = true;
  // renderizar tabela (vai usar filtros vazios)
  carregarProdutos();

  // caso haja hash inicial (#secPesquisa etc), rolar até lá
  if (location.hash) {
    const id = location.hash.replace('#', '');
    const el = document.getElementById(id);
    if (el) el.scrollIntoView();
  }
})();
