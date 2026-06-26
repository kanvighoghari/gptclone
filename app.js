import readline from 'node:readline/promises'
import OpenAI from "openai";
import { tavily } from "@tavily/core"


const tvly = tavily({ apiKey: process.env.TRAVILY });
const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

async function main() {

  const rl = readline.createInterface({input:process.stdin , output:process.stdout  })

 const messages = [
      {
        role: "system",
        content: "You are Jarvis. A personal Assistant",
      },
      // {
      //   role: "user",
      //   content: "What is current weather of surat ,gujarat,india",
      // },
    ]

   while(true){

    const question = await rl.question('You: ')

    if(question==='bye'){
      break;
    }
    
    messages.push({
      role:'user',
      content:question,
    })
    


    while(true){

      const response = await client.chat.completions.create({
          model: "openai/gpt-oss-20b",
          messages: messages ,
          tools: [
            {
              type: "function",
              function: {
                name: "webSearch",
                description: "Search the realtime data and information on internet",
                parameters: {
                  type: "object",
                  properties: {
                    query: {
                      type: "string",
                      description: "The search query to perform search on",
                    },
                  },
                  required: ["query"],
                },
              },
            },
          ],
          tool_choice: "auto",
      });

      const message = response.choices[0].message;
      messages.push(response.choices[0].message)
      const tool_calls = message.tool_calls;

      if (!tool_calls) {
        console.log(`Assistant: ${message.content}`);
        break;
      }

      for (const tool of tool_calls) {
        // console.log("tool: ", tool);
        const functionName = tool.function.name
        const functionParams = tool.function.arguments

        if(functionName === 'webSearch'){
            const toolResult = await webSearch(JSON.parse(functionParams))
            // console.log(toolResult)

            messages.push({
              tool_call_id: tool.id,
              role : 'tool',
              name: functionName,
              content: toolResult
            })
        }
      }
    }
   }

}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

async function webSearch({ query }) {
  // implementation

  console.log('web searching...')
  const response = await tvly.search(query);
  
  const finalResult = response.results.map(result => result.content).join('\n\n')

  return finalResult ;
}