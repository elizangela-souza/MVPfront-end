/*
  --------------------------------------------------------------------------------------
  Funções para acionar as operações de registros do Cooperado
  --------------------------------------------------------------------------------------
*/
async function postCooperado(inputMatricula, inputNome, inputCpf, inputData_nascimento, inputTelefone) {
    const formData = new FormData();
    formData.append('matricula', inputMatricula);
    formData.append('nome', inputNome);
    formData.append('cpf', inputCpf);
    formData.append('data_nascimento', inputData_nascimento);
    formData.append('telefone', inputTelefone);

    let url = 'http://127.0.0.1:5000/cadastrar_cooperado';
    const response = await fetch(url, {
        method: 'post',
        body: formData
    });
    const resultado = await response.json();

    if (!response.ok) {
        throw new Error(resultado.error || "Erro ao registrar cooperado");
    }

    return resultado;
}

async function newCooperado() {
    let inputMatricula = document.getElementById("matricula").value;
    let inputNome = document.getElementById("nome").value;
    let inputCpf = document.getElementById("cpf").value;
    let inputData_nascimento = document.getElementById("data_nascimento").value;
    let inputTelefone = document.getElementById("telefone").value;

    // Verificação de campos
    if (!inputMatricula || !inputNome || !inputCpf || !inputData_nascimento || !inputTelefone) {
        alert("Preencha os campos corretamente!");
        return;
    }
    try {
        await postCooperado(inputMatricula, inputNome, inputCpf, inputData_nascimento, inputTelefone);
        // Atualizar a tabela
        const dataFormatada = new Date(inputData_nascimento).toLocaleDateString("pt-BR");
        inserirLista(
            [inputMatricula, inputNome, inputCpf, dataFormatada, inputTelefone],
            "table_cooperado",
            "deletar_cooperado"
        );
        alert("Cooperado registrado!");
        document.getElementById("form_cooperado").reset();
    } catch (error) {
        alert("Erro ao registrar cooperado: " + error.message);
    }
}

//Eventos para carregar os dados nos formulários de edição
document.addEventListener("DOMContentLoaded", () => {
    if (window.location.pathname.endsWith("form_editar_cooperado.html")) {
        const params = new URLSearchParams(window.location.search);
        const matricula = params.get("matricula");
        if (matricula) {
            abrirFormularioCooperado(matricula);
        }
    }
});

document.addEventListener("DOMContentLoaded", () => {
    if (window.location.pathname.endsWith("form_editar_material.html")) {
        const params = new URLSearchParams(window.location.search);
        const codigo = params.get("codigo");
        if (codigo) {
            abrirFormularioMaterial(codigo);
        }
    }
});

//Função para abrir formulario de edição
function abrirFormularioCooperado(matricula) {
    fetch(`http://127.0.0.1:5000/buscar_cooperado?matricula=${matricula}`, { method: 'get' })
        .then(async (response) => {
            const resultado = await response.json();
            if (response.ok) {
                document.getElementById("editMatricula").value = resultado.matricula;
                document.getElementById("editNome").value = resultado.nome;
                document.getElementById("editTelefone").value = resultado.telefone;
            } else {
                alert("Erro: " + resultado.error);
            }
        })
        .catch((error) => {
            alert("Falha ao carregar cooperado: " + error.message);
        });
}

//Atualização do cooperado
function putCooperado() {
    const formData = new FormData();
    let matricula = document.getElementById("editMatricula").value;
    formData.append("matricula", matricula);
    formData.append("nome", document.getElementById("editNome").value);
    formData.append("telefone", document.getElementById("editTelefone").value);

    fetch(`http://127.0.0.1:5000/atualizar_cooperado`, {
        method: "put",
        body: formData
    })
        .then(async (response) => {
            const resultado = await response.json();
            if (response.ok) {
                alert("Cooperado atualizado com sucesso!");
                document.getElementById("form_editar_cooperado").reset();
                getCooperado(matricula);
            } else {
                alert("Erro: " + resultado.error);
            }
        })
        .catch((error) => {
            alert("Falha na comunicação com o servidor: " + error.message);
        });
}

//Função para criar card de visualização dos dados do Cooperado 
function getCooperado(matricula) {
    fetch(`http://127.0.0.1:5000/buscar_cooperado?matricula=${matricula}`, { method: 'get' })
        .then(async (response) => {
            const cooperado = await response.json();
            if (response.ok) {
                const section = document.getElementById("dados_cooperado");
                const dataFormatada = new Date(cooperado.data_nascimento).toLocaleDateString("pt-BR");
                section.innerHTML = `
                    <h2>Dados do Cooperado/a</h2>
                    <p><strong>Matrícula:</strong> ${cooperado.matricula}</p>
                    <p><strong>Nome:</strong> ${cooperado.nome}</p>
                    <p><strong>CPF:</strong> ${cooperado.cpf}</p>
                    <p><strong>Data de nascimento:</strong> ${dataFormatada}</p>
                    <p><strong>Telefone:</strong> ${cooperado.telefone}</p>
                `;
                section.style.display = "flex";
            } else {
                alert("Erro: " + cooperado.error);
            }
        })
        .catch((error) => {
            alert("Falha ao carregar cooperado: " + error.message);
        });
}

/*
  --------------------------------------------------------------------------------------
  Funções para listar os registros nas tabelas
  --------------------------------------------------------------------------------------
*/

async function getListagem(rota, callback) {
    let url = `http://127.0.0.1:5000/${rota}`;
    fetch(url, { method: 'GET' })
        .then(response => {
            if (!response.ok) {
                throw new Error("Erro na requisição");
            }
            return response.json();
        })
        .then(dados => {
            callback(dados);
        })
        .catch(error => {
            console.error("Erro no fetch:", error);
        });
}

function inserirLista(dados, idTabela, rotaExclusao) {
    const table = document.getElementById(idTabela);
    const tbody = table.querySelector("tbody");
    const row = tbody.insertRow();

    //Preencher as colunas
    dados.forEach(dado => {
        const cel = row.insertCell();
        cel.textContent = dado;
    });

    if (idTabela !== "table_triagem") {
        //Criar botões para exclusão e edição na tabela
        criarBotoes(row, idTabela, rotaExclusao, dados);
    }

    table.style.display = "table";
}

function criarBotoes(row, idTabela, rotaExclusao, dados) {
    //Criar botão de exclusão e edição menos na tabela de triagem
    const celAcaoDel = row.insertCell();
    const btnExcluir = document.createElement("button");
    btnExcluir.innerHTML = '<i class="fi fi-rr-trash"></i>';
    btnExcluir.className = "btn-icon";

    btnExcluir.onclick = () => delRegistro(row, dados[0], rotaExclusao);

    celAcaoDel.appendChild(btnExcluir);

    if (idTabela == "table_cooperado") {
        //Criar botão de edição na tabela de cooperados ou na tabela de materiais
        const celAcaoPutCooperado = row.insertCell();
        const btnEditarCooperado = document.createElement("button");
        btnEditarCooperado.innerHTML = '<i class="fi fi-rr-edit">';
        btnEditarCooperado.className = "btn-icon";

        btnEditarCooperado.onclick = () =>
            window.location.href = `form_editar_cooperado.html?matricula=${dados[0]}`;
        celAcaoPutCooperado.appendChild(btnEditarCooperado);
    } else {
        const celAcaoPutMaterial = row.insertCell();
        const btnEditar = document.createElement("button");
        btnEditar.innerHTML = '<i class="fi fi-rr-edit">';
        btnEditar.className = "btn-icon";

        btnEditar.onclick = () =>
            window.location.href = `form_editar_material.html?codigo=${dados[0]}`;
        celAcaoPutMaterial.appendChild(btnEditar);
    }
}


//Chamada para listar cooperados
getListagem("buscar_cooperados", (dados) => {
    dados.cooperados.forEach(item => {
        const dataFormatada = new Date(item.data_nascimento).toLocaleDateString("pt-BR");
        inserirLista(
            [item.matricula, item.nome, item.cpf, dataFormatada, item.telefone],
            "table_cooperado",
            "deletar_cooperado"
        );
    });
});

//Chamada para listar materiais recicláveis
getListagem("buscar_materiais", (dados) => {
    dados.materiais.forEach(item => {
        inserirLista(
            [item.codigo, item.categoria, item.quantidade_kg, item.valor_kg],
            "table_material",
            "deletar_material"
        );
    });
});

//Chamada para listar registros de triagem
getListagem("buscar_triagens", (dados) => {
    dados.triagens.forEach(item => {
        const dataFormatada = new Date(item.data_triagem).toLocaleDateString("pt-BR");
        inserirLista(
            [item.id_cooperado, item.id_material, dataFormatada, item.kg_material],
            "table_triagem",
            "null"
        );
    });
});

/*
  --------------------------------------------------------------------------------------
  Funções para excluir registro
  --------------------------------------------------------------------------------------
*/

function delRegistro(row, id, rotaExclusao) {
    if (confirm("Deseja realmente excluir este item?")) {

        fetch(`http://127.0.0.1:5000/${rotaExclusao}?id=${id}`, { method: "DELETE" })
            .then(response => {
                if (!response.ok) {
                    throw new Error("Erro ao excluir no servidor");
                }
                return response.json();
            })
            .then(data => {
                console.log(data.message || data.error);
                row.remove(); //Remove a linha da tabela
                alert("Registro excluído com sucesso!");
            })
            .catch(error => {
                console.error("Falha ao excluir:", error);
                alert("Erro ao excluir registro!");
            });
    }
}

/*
  --------------------------------------------------------------------------------------
  Funções para acionar as operações de registros do Material Reciclável
  --------------------------------------------------------------------------------------
*/
async function postMaterial(inputCodigo, inputCategoria, inputQuantidade, inputValor) {
    const formData = new FormData();
    formData.append('codigo', inputCodigo);
    formData.append('categoria', inputCategoria);
    formData.append('quantidade_kg', inputQuantidade);
    formData.append('valor_kg', inputValor);

    let url = 'http://127.0.0.1:5000/cadastrar_material';
    const response = await fetch(url, {
        method: 'post',
        body: formData
    })
    const resultado = await response.json();

    if (!response.ok) {
        throw new Error(resultado.error || "Erro ao registrar material");
    }

    return resultado;
}

async function newMaterial() {
    let inputCodigo = document.getElementById("codigo").value;
    let inputCategoria = document.getElementById("categoria").value;
    let inputQuantidade = parseFloat(document.getElementById("quantidade_kg").value);
    let inputValor = parseFloat(document.getElementById("valor_kg").value);

    // Verificação de campos
    if (!inputCodigo || !inputCategoria || isNaN(inputValor)) {
        alert("Preencha os campos corretamente!");
        return;
    }

    if (inputValor <= 0) {
        alert("Valor devem ser maiores que zero!");
        return;
    }
    try {
        await postMaterial(inputCodigo, inputCategoria, inputQuantidade, inputValor)
        // Atualizar a tabela
        inserirLista(
            [inputCodigo, inputCategoria, inputQuantidade, inputValor],
            "table_material",
            "deletar_material"
        );
        alert("Material reciclável registrado!");
        document.getElementById("form_material").reset();
    } catch (error) {
        alert("Erro ao registrar material reciclável: " + error.message);
    };
}

//Função para criar card de visualização dos dados do Cooperado 
function getMaterial(codigo) {
    fetch(`http://127.0.0.1:5000/buscar_material?codigo=${codigo}`, { method: 'get' })
        .then(async (response) => {
            const material = await response.json();
            if (response.ok) {
                const section = document.getElementById("dados_material");
                section.innerHTML = `
                    <h2>Dados do Material Reciclável</h2>
                    <p><strong>Código:</strong> ${material.codigo}</p>
                    <p><strong>Categoria:</strong> ${material.categoria}</p>
                    <p><strong>Quantidade(Kg):</strong> ${material.quantidade_kg}</p>
                    <p><strong>Valor por Kg:</strong> ${material.valor_kg}</p>

                `;
                section.style.display = "flex";
            } else {
                alert("Erro: " + material.error);
            }
        })
        .catch((error) => {
            alert("Falha ao carregar material: " + error.message);
        });
}

function abrirFormularioMaterial(codigo) {
    fetch(`http://127.0.0.1:5000/buscar_material?codigo=${codigo}`, { method: 'get' })
        .then(async (response) => {
            const resultado = await response.json();
            if (response.ok) {
                document.getElementById("editCodigo").value = resultado.codigo;
                document.getElementById("editValor").value = resultado.valor_kg;
            } else {
                alert("Erro: " + resultado.error);
            }
        })
        .catch((error) => {
            alert("Falha ao carregar material reciclável: " + error.message);
        });
}

//Atualização do material
function putMaterial() {
    const formData = new FormData();
    let codigo = document.getElementById("editCodigo").value;
    formData.append("codigo", codigo);
    formData.append("valor_kg", document.getElementById("editValor").value);

    fetch(`http://127.0.0.1:5000/atualizar_material`, {
        method: "put",
        body: formData
    })
        .then(async (response) => {
            const resultado = await response.json();
            if (response.ok) {
                alert("Material atualizado com sucesso!");
                document.getElementById("form_editar_material").reset();
                getMaterial(codigo);
            } else {
                alert("Erro: " + resultado.error);
            }
        })
        .catch((error) => {
            alert("Falha na comunicação com o servidor: " + error.message);
        });
}
/*
  --------------------------------------------------------------------------------------
  Funções para acionar as operações de registros da Triagem
  --------------------------------------------------------------------------------------
*/
async function postTriagem(inputCooperado, inputMaterial, inputData, inputKg) {
    const formData = new FormData();
    formData.append('id_cooperado', inputCooperado);
    formData.append('id_material', inputMaterial);
    formData.append('data_triagem', inputData);
    formData.append('kg_material', inputKg);

    let url = 'http://127.0.0.1:5000/cadastrar_triagem';
    const response = await fetch(url, {
        method: 'post',
        body: formData
    })
    const resultado = await response.json();
    if (!response.ok) {
        throw new Error(resultado.error || "Erro ao registrar triagem");
    }
    return resultado;
}

async function newTriagem() {
    let inputCooperado = document.getElementById("id_cooperado").value;
    let inputMaterial = document.getElementById("id_material").value;
    let inputData = document.getElementById("data_triagem").value;
    let inputKg = document.getElementById("kg_material").value;

    // Verificação de campos
    if (!inputCooperado || !inputMaterial || !inputData || isNaN(inputKg)) {
        alert("Preencha os campos corretamente!");
        return;
    }

    if (inputKg <= 0) {
        alert("Prencha um valor superior a zero no campo quantidade de material.");
        return;
    }
    try {
        await postTriagem(inputCooperado, inputMaterial, inputData, inputKg);
        // Atualizar a tabela
        const dataFormatada = new Date(inputData).toLocaleDateString("pt-BR");
        inserirLista(
            [inputCooperado, inputMaterial, dataFormatada, inputKg],
            "table_triagem",
            "null"
        );
        alert("Triagem registrada!");
        document.getElementById("form_triagem").reset();

    } catch (error) {
        alert("Erro ao registrar triagem: " + error.message);
    }
}
