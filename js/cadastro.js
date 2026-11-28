(function () {
  "use strict";

  var CHAVE_CONTAS = "marzio-contas";
  var form = document.getElementById("form-cadastro");
  var mensagem = document.getElementById("mensagem");

  function carregarContas() {
    try {
      var dados = JSON.parse(localStorage.getItem(CHAVE_CONTAS));
      return Array.isArray(dados) ? dados : [];
    } catch (e) {
      return [];
    }
  }

  function mostrarErro(texto, campo) {
    mensagem.textContent = texto;
    mensagem.classList.add("erro");
    if (campo) campo.focus();
  }

  form.addEventListener("submit", function (evento) {
    evento.preventDefault();

    var nome = form.elements["nome"].value.trim();
    var email = form.elements["email"].value.trim().toLowerCase();
    var campoSenha = form.elements["senha"];
    var campoConfirmar = form.elements["confirmar-senha"];

    if (!nome) {
      mostrarErro("Informe seu nome completo.", form.elements["nome"]);
      return;
    }
    if (campoSenha.value !== campoConfirmar.value) {
      mostrarErro("As senhas não são iguais. Digite a mesma senha nos dois campos.", campoConfirmar);
      return;
    }

    var contas = carregarContas();
    var jaExiste = contas.some(function (c) { return c.email === email; });
    if (jaExiste) {
      mostrarErro("Este e-mail já tem cadastro. Use a opção Entrar.", form.elements["email"]);
      return;
    }

    contas.push({
      nome: nome,
      email: email,
      telefone: form.elements["telefone"].value,
      nascimento: form.elements["nascimento"].value,
      senha: campoSenha.value,
      criadaEm: new Date().toISOString()
    });

    try {
      localStorage.setItem(CHAVE_CONTAS, JSON.stringify(contas));
    } catch (e) {
      mostrarErro("Não foi possível salvar o cadastro neste navegador.");
      return;
    }

    window.location.href = "login.html?cadastro=ok";
  });
})();
