document.getElementById('formLogin').addEventListener('submit', async function(event) {
    event.preventDefault(); 

    const loginDigitado = document.getElementById('login').value;
    const senhaDigitada = document.getElementById('senha').value;
    const mensagemErro = document.getElementById('mensagemErro');

    try {
        const resposta = await fetch('https://servidor-gerenciamentomds.onrender.com/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ login: loginDigitado, senha: senhaDigitada })
        });

        if (resposta.ok) {
            const dados = await resposta.json();
            
            sessionStorage.setItem('tokenJWT', dados.token);
            
            window.location.href = 'home.html'; 
        } else {
            mensagemErro.style.display = 'block';
        }
    } catch (erro) {
        console.error('Erro ao conectar com o servidor:', erro);
        alert('Erro ao tentar fazer login. Verifique sua conexão.');
    }
});