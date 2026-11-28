(function () {
  "use strict";

  var CHAVE_CONTAS = "marzio-contas";
  var CHAVE_SESSAO = "marzio-sessao";
  var form = document.getElementById("form-login");
  var mensagem = document.getElementById("mensagem");

  function carregarContas() {
    try {
      var dados = JSON.parse(localStorage.getItem(CHAVE_CONTAS));
      return Array.isArray(dados) ? dados : [];
    } catch (e) {
      return [];
    }
  }

  // Aviso após criar a conta.

  if (new URLSearchParams(window.location.search).get("cadastro") === "ok") {
    mensagem.textContent = "Conta criada com sucesso. Entre com seu e-mail e senha.";
    form.elements["email"].focus();
  }

  form.addEventListener("submit", function (evento) {
    evento.preventDefault();

    var email = form.elements["email"].value.trim().toLowerCase();
    var senha = form.elements["senha"].value;

    var conta = carregarContas().find(function (c) {
      return c.email === email && c.senha === senha;
    });

    if (!conta) {
      mensagem.textContent = "E-mail ou senha incorretos. Confira os dados e tente de novo.";
      mensagem.classList.add("erro");
      form.elements["senha"].value = "";
      form.elements["senha"].focus();
      return;
    }

    try {
      sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify({ nome: conta.nome, email: conta.email }));
    } catch (e) {
      // Sem sessionStorage o login ainda segue para o início.
    }
    window.location.href = "index.html";
  });
})();
