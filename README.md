k6 run --out influxdb=http://localhost:8086/k6 index.test.js


#RODAR OS CONTAINER
docker start performance-test-grafana-1
docker start performance-test-influxdb-1
docker start performance-test-serverest-1
docker start serverest


#PARAR OS CONTAINER
docker stop performance-test-grafana-1
docker stop performance-test-influxdb-1
docker stop performance-test-serverest-1
docker stop serverest



#RODAR UM ARQUIVO DE TESTE
k6 run --out influxdb=http://localhost:8086/k6 ./tests/load/criar-conta