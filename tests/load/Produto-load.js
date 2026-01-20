import http from "k6/http";
import { sleep, check } from "k6";


export const options = {
  vus: 100,
  duration: '10s',

  thresholds: {
    http_req_duration: ['p(95) < 500'],
    http_req_failed: ['rate < 0.01'],
  }
}
const base_URL = "http://localhost:3002";

// FAZ O LIGIN UMA VEZ E PEGAMOS O TOKEN PARA CRIAR PRODUTO
export function setup() {

  const loginRest = http.post(
    `${base_URL}/login`,

    JSON.stringify({
      email: "teste2@teste.com",
      password: "teste123",
    }),
    { headers: { "Content-Type": "application/json" } }

  );
  // Verifica se a resposta existe e tem corpo
  if (!loginRest || !loginRest.body) {
    throw new Error("Login falhou: resposta vazia");
  }

  // Verifica o status HTTP
  if (loginRest.status !== 200) {
    throw new Error(`Login falhou: status ${loginRest.status} - ${loginRest.body}`);
  }

  const token = loginRest.json("authorization")

  check(loginRest, {
    "login ok": (r) => r.status === 200,
    "token recebido": (r) => !!r.json("authorization"),
  });
  return { token };

}

export default function (data) {
  const playload = JSON.stringify({
    // Criando o nome do produto de forma dinâmica para evitar duplicação no banco
    // `Produto-k6-` é um prefixo fixo para identificar que o produto foi criado no teste k6
    // `${__VU}` é o número do Virtual User (usuário virtual) que está executando o teste agora
    // `${__ITER}` é o número da iteração que esse Virtual User está executando atualmente
    // Isso garante que cada produto tenha um nome único, por exemplo: Produto-k6-5-3
    nome: `Batubenga-${__VU}-${__ITER}`,
    preco: 470,
    descricao: "comida",
    quantidade: 10,
  });

  const params = {
    headers: {
      "Content-Type": "application/json",
      Authorization: data.token,
    },
  };
  const res = http.post(`${base_URL}/produtos`, playload, params);

  check(res, {
    "produto criado (201)": (r) => r.status === 201,
  });

  sleep(1);
}
