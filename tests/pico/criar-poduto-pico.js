import http from "k6/http";
import { sleep, check } from "k6";


export const options = {
 stages:[
    {duration:'5s',target:100},
    {duration:'5s',target:200},
    {duration:'10s',target:200},
    {duration:'5s',target:300}, {duration:'5s',target:0},
 ],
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
      email: "freudy@example.com",
      password: "123456",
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
    nome: `carola-${__VU}-${__ITER}`,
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


/**
 * NESSA ROTA QUANDO A CARGA FICA SUBINDO E DESCENDO
 * A api FICA MUITO LENTA EM 939ms , mas o ideal oque foi acordado no SLA e 500ms
 */