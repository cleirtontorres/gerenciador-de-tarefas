const express = require('express');
const app = express();
const conexao = require('./config/database');

app.use(express.json());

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

app.post('/categorias', async (req, res) => {
    try {
        const {nome, descricao} = req.body;
        const [resultado] = await conexao.query('INSERT INTO categorias (nome, descricao) VALUES (?, ?)', [nome, descricao]);

        res.status(201).json({ 
            mensagem: 'Categoria criada com sucesso!', 
            id: resultado.insertId,
            nome: nome,
            descricao: descricao
        });
    
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensagem: 'Erro ao criar categoria' });
    }
});

app.post('/tarefas', (req, res) => {
    const dados = req.body

    res.status(201).json({
        mensagem: 'Tarefa recebida com sucesso!',
        tarefa: dados
    })
})

conexao.getConnection()
    .then((connection) => {
        console.log('Conexão com o banco de dados estabelecida com sucesso!');
        connection.release();
    })
    .catch((erro) => {
        console.error('Erro ao conectar ao banco de dados:', erro);
    });

app.listen(3000, () => {
  console.log('Servidor rodando na porta 3000');
});