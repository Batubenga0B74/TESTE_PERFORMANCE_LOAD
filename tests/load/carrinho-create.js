import http from "k6/http";
import { check,sleep } from "k6";

 export const options = {
        vus:10,
        duration:"10s",
        thresholds:{
            checks: ["rate > 0.95"],
            http_req_failed: ["rate < 0.01"],
            http_req_duration: ["p(95) < 500"],
        }
 }
const base_URL = "http://localhost:3002/carrinhos";

export function setup(){
    const loginResposta = http.post(`${base_URL}`,
        JSON.stringify({
            email: "teste2@teste.com",
            password: "teste123",
        }),
        {headers:{"Content-Type": "application/json" }}

    );
    const token = loginResposta.json("authorization")
    check(loginResposta,{
        "Login feito com sucesso": (r)=> r.status === 200,
        "Token GErado": (r) => !! r.json("authorization")
    });
    return {token};
}