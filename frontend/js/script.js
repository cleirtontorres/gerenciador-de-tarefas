const API_URL = 'http://localhost:3000';

const formulario = document.querySelector('#form-tarefa');
const listaTarefas = document.querySelector('#lista-tarefas');
const campoCategoria = document.querySelector('#categoria');

async function carregarCategorias() {
    try {
        const resposta = await fetch(`${API_URL}/categorias`);
        const categorias = await resposta.json();

        categorias.forEach(categoria => {
            const opcao = document.createElement('option');

            opcao.value = categoria.id;
            opcao.textContent = categoria.NOME;

            campoCategoria.appendChild(opcao);
        });

    } catch (error) {
        console.error('Erro ao carregar categorias:', error);
    }
}

carregarCategorias();