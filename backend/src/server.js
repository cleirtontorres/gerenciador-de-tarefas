const express = require('express');
const app = express();
const conexao = require('./config/database');
const cors = require('cors');

app.use(express.json());
app.use(cors())

app.get('/', (req, res) => {
    res.json({
        mensagem: 'Aplicação está rodando corretamente!',
        status: 'OK'
    })
});

app.get('/categorias', async (req, res) => {
    try {
        const [categorias] = await conexao.query('SELECT * FROM categorias');
        res.json(categorias);

    } catch (error) {
        console.error(error);
        res.status(500).json({ mensagem: 'Erro ao buscar categorias' });
    }
});

app.get('/categorias/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const [categorias] = await conexao.query('SELECT * FROM categorias WHERE id = ?', [id]);

        if (categorias.length === 0) {
            return res.status(404).json({ mensagem: 'Categoria não encontrada' });
        }

        res.json(categorias[0]);
    } catch (error) {
        console.error('Erro ao buscar categoria:', error);
        res.status(500).json({ mensagem: 'Erro ao buscar categoria' });
    }
});

app.put('/categorias/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const { nome, descricao } = req.body;

        if (typeof nome !== 'string' || !nome.trim()) {
            return res.status(400).json({
                mensagem: 'Nome é obrigatório'
            });
        }

        const [existente] = await conexao.query(
            'SELECT id FROM categorias WHERE id = ?', [id]
        );

        if (existente.length === 0) {
            return res.status(404).json({ mensagem: 'Categoria não encontrada' });
        }

        await conexao.query(
            'UPDATE categorias SET nome = ?, descricao = ? WHERE id = ?',
            [nome.trim(), descricao ?? null, id]
        );

        res.json({ mensagem: 'Categoria atualizada com sucesso!' });
    } catch (error) {
        console.error('Erro ao atualizar categoria:', error);
        res.status(500).json({ mensagem: 'Erro ao atualizar categoria' });
    }
});

// DELETE /categorias/:id
app.delete('/categorias/:id', async (req, res) => {
    try {
        const id = req.params.id;

        const [existente] = await conexao.query(
            'SELECT id FROM categorias WHERE id = ?',
            [id]
        );

        if (existente.length === 0) {
            return res.status(404).json({
                mensagem: 'Categoria não encontrada'
            });
        }

        const [tarefas] = await conexao.query(
            'SELECT id FROM tarefas WHERE categoria_id = ? LIMIT 1',
            [id]
        );

        if (tarefas.length > 0) {
            return res.status(409).json({
                mensagem: 'Não é possível excluir uma categoria vinculada a tarefas'
            });
        }

        await conexao.query(
            'DELETE FROM categorias WHERE id = ?',
            [id]
        );

        res.json({
            mensagem: 'Categoria excluída com sucesso!'
        });

    } catch (error) {
        console.error('Erro ao excluir categoria:', error);

        res.status(500).json({
            mensagem: 'Erro ao excluir categoria'
        });
    }
});


app.post('/categorias', async (req, res) => {
    try {
        const { nome, descricao } = req.body;

        if (typeof nome !== 'string' || !nome.trim()) {
            return res.status(400).json({
                mensagem: 'O nome da categoria é obrigatório'
            });
        }

        const [resultado] = await conexao.query(
            'INSERT INTO categorias (nome, descricao) VALUES (?, ?)',
            [nome.trim(), descricao ?? null]
        );

        res.status(201).json({
            mensagem: 'Categoria criada com sucesso!',
            id: resultado.insertId,
            nome: nome.trim(),
            descricao: descricao ?? null
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensagem: 'Erro ao criar categoria'
        });
    }
});

app.post('/tarefas', async (req, res) => {
    try {
        const {
            titulo,
            descricao,
            prioridade,
            categoria_id
        } = req.body;

        if (typeof titulo !== 'string' || !titulo.trim()) {
            return res.status(400).json({
                mensagem: 'O título da tarefa é obrigatório'
            });
        }

        if (!['baixa', 'media', 'alta'].includes(prioridade)) {
            return res.status(400).json({
                mensagem: 'A prioridade deve ser baixa, media ou alta'
            });
        }

        if (categoria_id !== null && categoria_id !== undefined) {
            const [categoria] = await conexao.query(
                'SELECT id FROM categorias WHERE id = ?',
                [categoria_id]
            );

            if (categoria.length === 0) {
                return res.status(400).json({
                    mensagem: 'A categoria informada não existe'
                });
            }
        }

        const [resultado] = await conexao.query(
            `INSERT INTO tarefas
            (titulo, descricao, prioridade, categoria_id)
            VALUES (?, ?, ?, ?)`,
            [titulo.trim(), descricao ?? null, prioridade, categoria_id ?? null]
        );

        res.status(201).json({
            mensagem: 'Tarefa criada com sucesso!',
            id: resultado.insertId
        });

    } catch (error) {
        console.error('Erro ao criar tarefa:', error);
        res.status(500).json({
            mensagem: 'Erro ao criar tarefa'
        });
    }
});

app.get('/tarefas', async (req, res) => {
    try {
        const [tarefas] = await conexao.query(`
            SELECT 
                tarefas.*,
                categorias.nome AS categoria
            FROM tarefas
            LEFT JOIN categorias
            ON tarefas.categoria_id = categorias.id
            `);

        res.json(tarefas);

    } catch (error) {
        console.error('Erro ao buscar tarefas:', error);
        res.status(500).json({ mensagem: 'Erro ao buscar tarefas' });
    }
})

app.get('/tarefas/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const [tarefas] = await conexao.query(`
            SELECT
            tarefas.*,
            categorias.nome AS categoria
            FROM tarefas
            LEFT JOIN categorias
            ON tarefas.categoria_id = categorias.id
            WHERE tarefas.id = ?
        `, [id]);

        if (tarefas.length === 0) {
            return res.status(404).json({ mensagem: 'Tarefa não encontrada' });
        }

        res.json(tarefas[0]);
    } catch (error) {
        console.error('Erro ao buscar tarefa:', error);
        res.status(500).json({ mensagem: 'Erro ao buscar tarefa' });
    }
});

app.put('/tarefas/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const {
            titulo,
            descricao,
            prioridade,
            concluida,
            categoria_id
        } = req.body;

        if (
            typeof titulo !== 'string' ||
            !titulo.trim() ||
            !['baixa', 'media', 'alta'].includes(prioridade) ||
            (concluida !== undefined && typeof concluida !== 'boolean')
        ) {
            return res.status(400).json({
                mensagem: 'Título e prioridade são obrigatórios, e concluida deve ser verdadeiro ou falso'
            });
        }

        const [existente] = await conexao.query(
            'SELECT id FROM tarefas WHERE id = ?', [id]
        );

        if (existente.length === 0) {
            return res.status(404).json({ mensagem: 'Tarefa não encontrada' });
        }

        if (categoria_id !== null && categoria_id !== undefined) {
            const [categoria] = await conexao.query(
                'SELECT id FROM categorias WHERE id = ?',
                [categoria_id]
            );

            if (categoria.length === 0) {
                return res.status(400).json({
                    mensagem: 'A categoria informada não existe'
                });
            }
        }

        await conexao.query(
            `UPDATE tarefas
            SET titulo = ?,
                descricao = ?,
                prioridade = ?,
                concluida = ?,
                categoria_id = ?
            WHERE id = ?`,
            [
                titulo.trim(),
                descricao ?? null,
                prioridade,
                concluida ?? false,
                categoria_id ?? null,
                id
            ]
        );

        res.json({
            mensagem: 'Tarefa atualizada com sucesso!'
        })
    } catch (error) {
        console.error('Erro ao atualizar tarefa:', error);
        res.status(500).json({ mensagem: 'Erro ao atualizar tarefa' });
    }
});

app.delete('/tarefas/:id', async (req, res) => {
    try {
        const id = req.params.id;

        const [resultado] = await conexao.query(
            'DELETE FROM tarefas WHERE id = ?', [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensagem: 'Tarefa não encontrada' });
        }

        res.json({ mensagem: 'Tarefa deletada com sucesso!' });

    } catch (error) {
        console.error('Erro ao deletar tarefa:', error);
        res.status(500).json({
            mensagem: 'Erro ao deletar tarefa'
        });
    }
});


conexao.getConnection()
    .then((connection) => {
        console.log('Conexão com o banco de dados estabelecida com sucesso!');
        connection.release();
    })
    .catch((erro) => {
        console.error('Erro ao conectar ao banco de dados:', erro);
    });

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
