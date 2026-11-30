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

async function carregarTarefas() {
    try {
        const resposta = await fetch(`${API_URL}/tarefas`);
        const tarefas = await resposta.json();

        listaTarefas.innerHTML = '';

        tarefas.forEach(tarefa => {
            const item = document.createElement('div');

            item.innerHTML = `
                <h3>${tarefa.titulo}</h3>
                <p>${tarefa.descricao || 'Sem descrição'}</p>
                <p>Prioridade: ${tarefa.prioridade}</p>
                <p>Categoria: ${tarefa.categoria || 'Sem categoria'}</p>
            `;

            listaTarefas.appendChild(item);
        });

    } catch (error) {
        console.error('Erro ao carregar tarefas:', error);
    }
}


carregarCategorias();
carregarTarefas();