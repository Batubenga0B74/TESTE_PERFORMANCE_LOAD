import http from "k6/http";
import { sleep, check } from "k6";
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";


// CONFIGURAÇÃO DO TESTE
export const options = {
  stages:[
    {duration:'5s',target:100},
    {duration:'5s',target:200},
    {duration:'10s',target:200},
    {duration:'5s',target:300}, {duration:'5s',target:0},
  ],
    // Métricas de qualidade (SLAs)
    thresholds: {
        // 95% das requisições devem responder em menos de 500ms
        http_req_duration: ['p(95) < 500'],

        // Taxa de erro deve ser menor que 1%
        http_req_failed: ['rate < 0.01'],
    },
};

// GERAÇÃO DE RELATÓRIO HTML
export function handleSummary(data) {
    return {
        // Nome do arquivo HTML gerado ao final do teste
        "StressTestLogin.html": htmlReport(data),
    };
}

const base_URL = 'http://localhost:3002';

// SETUP (executa 1x antes do teste)
export function setup() {

    // Corpo da requisição de login
    const payload = JSON.stringify({
        email: "fbatubenga@gmail.com",
        password: "teste1",
    });

    // Headers da requisição
    const params = {
        headers: {
            "Content-Type": "application/json",
        },
    };

    // Faz a requisição de login
    const res = http.post(`${base_URL}/login`, payload, params);

    // Valida se o login foi bem-sucedido
    check(res, {
        "login status 200": (r) => r.status === 200,
    });

    // Extrai o token da resposta
    // No ServeRest o campo chama-se "authorization"
    const token = res.json("authorization");

    // Retorna o token para ser usado pelos VUs
    return token;
}


// ===============================
// FUNÇÃO PRINCIPAL DO TESTE
// ===============================
export default function (token) {

    // Headers com token Bearer para rotas protegidas
    const params = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    // Requisição autenticada
    const res = http.get(`${base_URL}/usuarios`, params);

    check(res, {
        "status code é 200": (r) => r.status === 200,
    });

    sleep(1);
}
