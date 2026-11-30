
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import "@/app/cadastro/cadastro.css";
import "bootstrap-icons/font/bootstrap-icons.css";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export default function Cadastro() {
    const router = useRouter();

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");
    const [idMunicipio, setIdMunicipio] = useState("");

    const [municipios, setMunicipios] = useState([]);
    const [carregandoMunicipios, setCarregandoMunicipios] = useState(true);

    const [mensagem, setMensagem] = useState("");
    const [tipoMensagem, setTipoMensagem] = useState("");
    const [carregando, setCarregando] = useState(false);

    // Buscar municípios disponíveis
    useEffect(() => {
        async function buscarMunicipios() {
            try {
                const resposta = await fetch(
                    `${API_URL.replace(/\/$/, "")}/auth/municipios`
                );

                const tipoConteudo =
                    resposta.headers.get("content-type") || "";

                if (!tipoConteudo.includes("application/json")) {
                    throw new Error(
                        "O servidor retornou uma resposta inesperada ao carregar os municípios."
                    );
                }

                const dados = await resposta.json();

                if (!resposta.ok) {
                    throw new Error(
                        dados.mensagem ||
                        "Não foi possível carregar os municípios."
                    );
                }

                setMunicipios(dados.municipios || []);
            } catch (erro) {
                console.error("Erro ao buscar municípios:", erro);
                setMensagem(erro.message);
                setTipoMensagem("erro");
            } finally {
                setCarregandoMunicipios(false);
            }
        }

        buscarMunicipios();
    }, []);

    async function handleCadastro(e) {
        e.preventDefault();

        setMensagem("");
        setTipoMensagem("");

        if (
            !nome.trim() ||
            !email.trim() ||
            !senha ||
            !confirmarSenha ||
            !idMunicipio
        ) {
            setMensagem("Preencha todos os campos.");
            setTipoMensagem("erro");
            return;
        }

        if (nome.trim().length < 3) {
            setMensagem("Informe seu nome completo.");
            setTipoMensagem("erro");
            return;
        }

        const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formatoEmail.test(email.trim())) {
            setMensagem("Informe um e-mail válido.");
            setTipoMensagem("erro");
            return;
        }

        if (senha.length < 8) {
            setMensagem("A senha deve ter pelo menos 8 caracteres.");
            setTipoMensagem("erro");
            return;
        }

        if (senha !== confirmarSenha) {
            setMensagem("As senhas não coincidem.");
            setTipoMensagem("erro");
            return;
        }

        try {
            setCarregando(true);

            const url = `${API_URL.replace(/\/$/, "")}/auth/registrar`;

            const resposta = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    nome: nome.trim(),
                    email: email.trim().toLowerCase(),
                    senha,
                    confirmarSenha,
                    id_municipio: Number(idMunicipio),
                }),
            });

            const tipoConteudo =
                resposta.headers.get("content-type") || "";

            if (!tipoConteudo.includes("application/json")) {
                const texto = await resposta.text();

                console.error("Resposta não JSON recebida:", {
                    status: resposta.status,
                    url: resposta.url,
                    resposta: texto,
                });

                throw new Error(
                    `A API retornou uma resposta inesperada (HTTP ${resposta.status}).`
                );
            }

            const dados = await resposta.json();

            if (!resposta.ok) {
                throw new Error(
                    dados.mensagem ||
                    "Não foi possível realizar o cadastro."
                );
            }

            setMensagem(
                "Conta criada com sucesso! Redirecionando para o login..."
            );
            setTipoMensagem("sucesso");

            setNome("");
            setEmail("");
            setSenha("");
            setConfirmarSenha("");
            setIdMunicipio("");

            setTimeout(() => {
                router.push("/login");
            }, 1800);

        } catch (erro) {
            console.error("Erro ao realizar cadastro:", erro);

            setMensagem(
                erro.message || "Erro ao conectar com o servidor."
            );

            setTipoMensagem("erro");
        } finally {
            setCarregando(false);
        }
    }

    return (
        <main className="page-cadastro">

            {/* Painel esquerdo */}
            <section className="cadastro-lado-esquerdo">

                <div className="cadastro-card-apresentacao">

                    <img
                        className="cadastro-logo"
                        src="/imagens/logo.png"
                        alt="Logo AlertABC"
                    />

                    <div className="cadastro-texto-esquerdo">
                        <h1>
                            Faça parte de uma{" "}
                            <span>comunidade mais segura.</span>
                        </h1>

                        <p>
                            Registre e acompanhe relatos de ocorrências
                            por região, contribuindo para uma cidade
                            mais informada e segura.
                        </p>
                    </div>

                    <div className="cadastro-beneficios">

                        <div className="cadastro-beneficio">
                            <i className="bi bi-geo-alt"></i>
                            <h3>Mapa interativo</h3>
                            <p>Visualize relatos por localização.</p>
                        </div>

                        <div className="cadastro-beneficio">
                            <i className="bi bi-file-earmark-plus"></i>
                            <h3>Registre relatos</h3>
                            <p>Compartilhe informações com a comunidade.</p>
                        </div>

                        <div className="cadastro-beneficio">
                            <i className="bi bi-shield-check"></i>
                            <h3>Mais segurança</h3>
                            <p>Contribua para uma cidade mais informada.</p>
                        </div>

                    </div>
                </div>

            </section>

            {/* Painel direito */}
            <section className="cadastro-lado-direito">

                <div className="cadastro-container-formulario">

                    <div className="cadastro-cabecalho">
                        <span className="cadastro-etiqueta">
                            ALERTABC
                        </span>

                        <h2>Crie sua conta</h2>

                        <p>
                            Preencha os dados abaixo para começar
                            a usar a AlertABC.
                        </p>
                    </div>

                    <form
                        className="cadastro-formulario"
                        onSubmit={handleCadastro}
                    >

                        <div className="cadastro-campo">
                            <label htmlFor="nome">Nome completo</label>

                            <input
                                id="nome"
                                type="text"
                                placeholder="Digite seu nome completo"
                                value={nome}
                                onChange={(e) => setNome(e.target.value)}
                                autoComplete="name"
                                disabled={carregando}
                                required
                            />
                        </div>

                        <div className="cadastro-campo">
                            <label htmlFor="email">E-mail</label>

                            <input
                                id="email"
                                type="email"
                                placeholder="Digite seu e-mail"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="email"
                                disabled={carregando}
                                required
                            />
                        </div>

                        <div className="cadastro-campo">
                            <label htmlFor="municipio">Município</label>

                            <select
                                id="municipio"
                                value={idMunicipio}
                                onChange={(e) =>
                                    setIdMunicipio(e.target.value)
                                }
                                disabled={
                                    carregando || carregandoMunicipios
                                }
                                required
                            >
                                <option value="">
                                    {carregandoMunicipios
                                        ? "Carregando municípios..."
                                        : "Selecione seu município"}
                                </option>

                                {municipios.map((municipio) => (
                                    <option
                                        key={municipio.id_municipio}
                                        value={municipio.id_municipio}
                                    >
                                        {municipio.nome}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="cadastro-campo">
                            <label htmlFor="senha">Senha</label>

                            <input
                                id="senha"
                                type="password"
                                placeholder="Digite sua senha"
                                value={senha}
                                onChange={(e) => setSenha(e.target.value)}
                                autoComplete="new-password"
                                disabled={carregando}
                                required
                            />
                            <small>Mínimo de 8 caracteres.</small>
                        </div>

                        <div className="cadastro-campo">
                            <label htmlFor="confirmarSenha">
                                Confirmar senha
                            </label>

                            <input
                                id="confirmarSenha"
                                type="password"
                                placeholder="Confirme sua senha"
                                value={confirmarSenha}
                                onChange={(e) =>
                                    setConfirmarSenha(e.target.value)
                                }
                                autoComplete="new-password"
                                disabled={carregando}
                                required
                            />
                        </div>

                        {mensagem && (
                            <div
                                className={`cadastro-mensagem ${tipoMensagem}`}
                                role="alert"
                            >
                                <i
                                    className={
                                        tipoMensagem === "sucesso"
                                            ? "bi bi-check-circle"
                                            : "bi bi-exclamation-circle"
                                    }
                                ></i>

                                <span>{mensagem}</span>
                            </div>
                        )}

                        <button
                            className="cadastro-botao"
                            type="submit"
                            disabled={
                                carregando || carregandoMunicipios
                            }
                        >
                            {carregando
                                ? "Criando conta..."
                                : "Criar minha conta"}

                            {!carregando && (
                                <i className="bi bi-arrow-right"></i>
                            )}
                        </button>

                    </form>

                    <div className="cadastro-link-login">
                        <p>
                            Já possui uma conta?{" "}
                            <a href="/login">Entrar</a>
                        </p>
                    </div>

                    <div className="cadastro-aviso">
                        <i className="bi bi-shield-lock"></i>
                        <span>Seus dados são utilizados para criar sua conta.</span>
                    </div>

                </div>
            </section>

        </main>
    );
}
