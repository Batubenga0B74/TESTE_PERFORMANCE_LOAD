import http from "k6/http";
import { check, sleep } from "k6";
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";

export const options = {
  stages:[
    {duration:'5s',target:10},
    {duration:'5s',target:100},
    {duration:'10s',target:100},
    {duration:'5s',target:10}, {duration:'5s',target:0},
  ],
  thresholds: {
    checks: ['rate > 0.95'],
    http_req_failed: ['rate < 0.01'],
    http_req_duration: ['p(95) < 500'],
    checks: ['rate > 0.95'] 

  },
};

export function handleSummary(data) {
  return {
    "teste de pico.html": htmlReport(data),
  };
}

export default function () {
  const base_URL = "http://localhost:3002";
  const USER = `user_${Math.random()}@gmail.com`;

  const payload = JSON.stringify({
    nome: "Usuário Load Test",
    email: USER,
    password: "teste123",
    administrador: "true",
  });

  const params = {
    headers: {
      "Content-Type": "application/json",
    },
  };

  const res = http.post(`${base_URL}/usuarios`, payload, params);

  check(res, {
    "usuário criado (201)": (r) => r.status === 201,
  });

  sleep(1);
}
