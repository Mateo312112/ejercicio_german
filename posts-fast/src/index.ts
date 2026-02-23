import axios from "axios";

const BASE_URL = "https://jsonplaceholder.typicode.com/posts";

async function run(): Promise<void> {
  const start = Date.now();

  const requests: Promise<any>[] = [];

  for (let i = 10; i <= 98; i++) {
    requests.push(axios.get(`${BASE_URL}/${i}`));
  }

  const results = await Promise.allSettled(requests);

  const success = results.filter(r => r.status === "fulfilled").length;
  const failed = results.filter(r => r.status === "rejected").length;

  const end = Date.now();

  console.log("================================");
  console.log(`Total solicitados: 89`);
  console.log(`Exitosos: ${success}`);
  console.log(`Fallidos: ${failed}`);
  console.log(`Tiempo total: ${end - start} ms`);
  console.log("================================");
}

run();
