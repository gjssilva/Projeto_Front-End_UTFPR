(function () {
  "use strict";

  var CHAVE = "marzio-usuarios";
  var form = document.getElementById("form-usuario");
  var inputNome = document.getElementById("nome");
  var inputEmail = document.getElementById("email");
  var mensagem = document.getElementById("mensagem");
  var lista = document.getElementById("lista-usuarios");
  var vazio = document.getElementById("lista-vazia");
  var contador = document.getElementById("contador");
  var selectCampo = document.getElementById("campo-pesquisa");
  var inputPesquisa = document.getElementById("pesquisa");
  var btnExcluirTodos = document.getElementById("btn-excluir-todos");
  var usuarios = carregar();

  // Local Storag.

  function carregar() {
    try {
      var dados = JSON.parse(localStorage.getItem(CHAVE));
      return Array.isArray(dados) ? dados : [];
    } catch (e) {
      return [];
    }
  }

  function salvar() {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(usuarios));
      return true;
    } catch (e) {
      mostrarMensagem("Não foi possível salvar os dados neste navegador.", true);
      return false;
    }
  }

  // Formata o input para letra minúscula e sem acento.
  function normalizar(texto) {
    return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function formatarData(iso) {
    return new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
  }

  function gerarId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function mostrarMensagem(texto, erro) {
    mensagem.textContent = texto;
    mensagem.classList.toggle("erro", Boolean(erro));
  }

  // Lista.

  function criarItem(usuario) {
    var li = document.createElement("li");

    var data = document.createElement("time");
    data.className = "usuario-data";
    data.dateTime = usuario.data;
    data.textContent = formatarData(usuario.data);

    var nome = document.createElement("span");
    nome.className = "usuario-nome";
    nome.textContent = usuario.nome;

    var email = document.createElement("span");
    email.className = "usuario-email";
    email.textContent = usuario.email;

    var botao = document.createElement("button");
    botao.type = "button";
    botao.className = "botao botao-contorno botao-pequeno";
    botao.textContent = "Excluir";
    botao.dataset.id = usuario.id;
    botao.setAttribute("aria-label", "Excluir " + usuario.nome);

    li.append(data, nome, email, botao);
    return li;
  }

  function filtrar() {
    var termo = normalizar(inputPesquisa.value.trim());
    if (!termo) return usuarios;

    var campo = selectCampo.value;
    return usuarios.filter(function (u) {
      var nome = normalizar(u.nome);
      var email = normalizar(u.email);
      if (campo === "nome") return nome.includes(termo);
      if (campo === "email") return email.includes(termo);
      return nome.includes(termo) || email.includes(termo);
    });
  }

  function renderizar() {
    var visiveis = filtrar();
    lista.replaceChildren.apply(lista, visiveis.map(criarItem));

    var pesquisando = inputPesquisa.value.trim() !== "";

    if (usuarios.length === 0) {
      vazio.textContent = "Nenhum usuário cadastrado.";
    } else if (visiveis.length === 0 && pesquisando) {
      vazio.textContent = "Nenhum usuário encontrado.";
    }
    vazio.hidden = visiveis.length > 0;

    if (usuarios.length === 0) {
      contador.textContent = "";
    } else if (pesquisando) {
      contador.textContent = "Mostrando " + visiveis.length + " de " + usuarios.length + " usuários.";
    } else {
      contador.textContent = usuarios.length === 1 ? "1 usuário cadastrado." : usuarios.length + " usuários cadastrados.";
    }

    btnExcluirTodos.disabled = usuarios.length === 0;
  }

  // Ações.

  function cadastrar(evento) {
    evento.preventDefault();

    var nome = inputNome.value.trim();
    var email = inputEmail.value.trim();

    if (!nome) {
      mostrarMensagem("Informe o nome do usuário.", true);
      inputNome.focus();
      return;
    }
    if (!email || !inputEmail.checkValidity()) {
      mostrarMensagem("Informe um e-mail válido, como nome@exemplo.com.", true);
      inputEmail.focus();
      return;
    }
    var jaExiste = usuarios.some(function (u) {
      return u.email.toLowerCase() === email.toLowerCase();
    });
    if (jaExiste) {
      mostrarMensagem("Este e-mail já está cadastrado.", true);
      inputEmail.focus();
      return;
    }

    
    usuarios.unshift({ id: gerarId(), nome: nome, email: email, data: new Date().toISOString() });

    if (!salvar()) {
      usuarios.shift();
      return;
    }

    form.reset();
    inputPesquisa.value = "";
    renderizar();
    mostrarMensagem("Usuário cadastrado com sucesso.", false);
    inputNome.focus();
  }

  function limparCampos() {
    mostrarMensagem("", false);
    inputNome.focus();
  }

  function excluirItem(evento) {
    var botao = evento.target.closest("button[data-id]");
    if (!botao) return;

    usuarios = usuarios.filter(function (u) { return u.id !== botao.dataset.id; });
    salvar();
    renderizar();
    mostrarMensagem("Usuário excluído.", false);
  }

  function excluirTodos() {
    if (usuarios.length === 0) return;
    if (!confirm("Excluir todos os usuários cadastrados? Esta ação não pode ser desfeita.")) return;

    usuarios = [];
    try {
      localStorage.removeItem(CHAVE);
    } catch (e) {
      mostrarMensagem("Não foi possível limpar os dados salvos neste navegador.", true);
    }
    renderizar();
    mostrarMensagem("Todos os usuários foram excluídos.", false);
  }

  // Eventos.

  form.addEventListener("submit", cadastrar);
  form.addEventListener("reset", limparCampos);
  lista.addEventListener("click", excluirItem);
  btnExcluirTodos.addEventListener("click", excluirTodos);
  inputPesquisa.addEventListener("input", renderizar);
  selectCampo.addEventListener("change", renderizar);

  renderizar();
})();