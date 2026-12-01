const API_URL = 'https://gerenciador-de-tarefas-bhxy.onrender.com';

const formulario = document.querySelector('#form-tarefa');
const listaTarefas = document.querySelector('#lista-tarefas');
const campoCategoria = document.querySelector('#categoria');
const filtroStatus = document.querySelector('#filtro-status');
const filtroPrioridade = document.querySelector('#filtro-prioridade');
const filtroCategoria = document.querySelector('#filtro-categoria');

let tarefaEditando = null;
let tarefaConcluidaEditando = false;

async function carregarCategorias() {
    try {
        const resposta = await fetch(`${API_URL}/categorias`);
        const categorias = await resposta.json();

        categorias.forEach(categoria => {
            const opcao = document.createElement('option');

            opcao.value = categoria.id;
            opcao.textContent = categoria.NOME;

            campoCategoria.appendChild(opcao);

            const opcaoFiltro = document.createElement('option');

            opcaoFiltro.value = categoria.id;
            opcaoFiltro.textContent = categoria.NOME;

            filtroCategoria.appendChild(opcaoFiltro);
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

        const statusSelecionado = filtroStatus.value;
        const prioridadeSelecionada = filtroPrioridade.value;
        const categoriaSelecionada = filtroCategoria.value;

        const tarefasFiltradas = tarefas.filter(tarefa => {
            const correspondeStatus =
                statusSelecionado === 'todas' ||
                (statusSelecionado === 'pendente' && !Number(tarefa.concluida)) ||
                (statusSelecionado === 'concluida' && Number(tarefa.concluida));

            const correspondePrioridade =
                prioridadeSelecionada === 'todas' ||
                tarefa.prioridade === prioridadeSelecionada;

            const correspondeCategoria =
                categoriaSelecionada === 'todas' ||
                String(tarefa.categoria_id) === categoriaSelecionada;

            return correspondeStatus && correspondePrioridade && correspondeCategoria;
        });

        tarefasFiltradas.forEach(tarefa => {
            const item = document.createElement('div');

            item.innerHTML = `
                <h3>${tarefa.titulo}</h3>
                <p>${tarefa.descricao || 'Sem descrição'}</p>
                <p>Prioridade: ${tarefa.prioridade}</p>
                <p>Categoria: ${tarefa.categoria || 'Sem categoria'}</p>
                <p>Status: ${Number(tarefa.concluida) ? 'Concluída' : 'Pendente'}</p>
                <button class="btn-concluir">
                    ${Number(tarefa.concluida) ? 'Reabrir tarefa' : 'Concluir tarefa'}
                </button>

                <button class="btn-excluir">Excluir tarefa</button>

                <button class="btn-editar">Editar</button>
            `;

            const botaoConcluir = item.querySelector('.btn-concluir');

            botaoConcluir.addEventListener('click', async () => {
                try {
                    const resposta = await fetch(`${API_URL}/tarefas/${tarefa.id}`, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            titulo: tarefa.titulo,
                            descricao: tarefa.descricao,
                            prioridade: tarefa.prioridade,
                            concluida: !Boolean(Number(tarefa.concluida)),
                            categoria_id: tarefa.categoria_id
                        })
                    });

                    const resultado = await resposta.json();

                    if (!resposta.ok) {
                        throw new Error(resultado.mensagem);
                    }

                    await carregarTarefas();

                } catch (error) {
                    console.error('Erro ao atualizar tarefa:', error);
                    alert('Não foi possível atualizar a tarefa.');
                }
            });

            const botaoExcluir = item.querySelector('.btn-excluir');

            botaoExcluir.addEventListener('click', async () => {
                const confirmar = confirm('Deseja realmente excluir esta tarefa?');

                if (!confirmar) return;

                try {
                    const resposta = await fetch(`${API_URL}/tarefas/${tarefa.id}`, {
                        method: 'DELETE'
                    });

                    const resultado = await resposta.json();

                    if (!resposta.ok) {
                        throw new Error(resultado.mensagem);
                    }

                    await carregarTarefas();

                } catch (error) {
                    console.error('Erro ao excluir tarefa:', error);
                    alert('Não foi possível excluir a tarefa.');
                }
            });

            const botaoEditar = item.querySelector('.btn-editar');

            botaoEditar.addEventListener('click', () => {
                tarefaEditando = tarefa.id;
                tarefaConcluidaEditando = Boolean(Number(tarefa.concluida));

                document.querySelector('#titulo').value = tarefa.titulo;
                document.querySelector('#descricao').value = tarefa.descricao || '';
                document.querySelector('#prioridade').value = tarefa.prioridade;
                campoCategoria.value = tarefa.categoria_id || '';

                document.querySelector('#titulo').focus();
            });

            listaTarefas.appendChild(item);
        });

    } catch (error) {
        console.error('Erro ao carregar tarefas:', error);
    }
}

formulario.addEventListener('submit', async (event) => {
    event.preventDefault();

    const tarefa = {
        titulo: document.querySelector('#titulo').value,
        descricao: document.querySelector('#descricao').value,
        prioridade: document.querySelector('#prioridade').value,
        categoria_id: campoCategoria.value || null,
        concluida: tarefaConcluidaEditando
    };

    const editando = tarefaEditando !== null;

    try {
        const resposta = await fetch(
            editando
                ? `${API_URL}/tarefas/${tarefaEditando}`
                : `${API_URL}/tarefas`,
            {
                method: editando ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(tarefa)
            }
        );

        const resultado = await resposta.json();

        if (!resposta.ok) {
            throw new Error(resultado.mensagem);
        }

        formulario.reset();
        tarefaEditando = null;
        tarefaConcluidaEditando = false;

        await carregarTarefas();

        alert(editando
            ? 'Tarefa atualizada com sucesso!'
            : 'Tarefa cadastrada com sucesso!');

    } catch (error) {
        console.error('Erro ao salvar tarefa:', error);
        alert('Não foi possível salvar a tarefa.');
    }
});

carregarCategorias();
carregarTarefas();

filtroStatus.addEventListener('change', carregarTarefas);
filtroPrioridade.addEventListener('change', carregarTarefas);
filtroCategoria.addEventListener('change', carregarTarefas);