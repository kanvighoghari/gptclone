import OpenAI from "openai";
import { tavily } from "@tavily/core"
import NodeCache from 'node-cache';
import { threadId } from 'node:worker_threads';


const tvly = tavily({ apiKey: process.env.TRAVILY });
const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

const cache = new NodeCache({stdTTL: 60*60*24})

export async function generate(userMessage) {
 const baseMsg = [
      {
        role: `system`,
        content: `You are a personal Assistant . Every time user question somethimg answer in simple plain english.
        
        #IMPORTANT FORMATTING RULES#
        - Do NOT use markdown formatting of any kind.
        - No bold (**text**), no italic (*text*), no headers (#).
        - If respond is more than 3 lines than respond it numbered points like:
          1. First point here.
          2. Second point here.
        - Each point should be a short, clear sentence.
        - Plain text only — no symbols for formatting.

        If you know answer of question than answer directly. 
        If question is about real time or up-to date information ,local or you dont't the answe to question ,use the available tools to find it.
        Make sure you answer is always in point-wise manner.
        You have access to following tool:
        webSearch(query: String): Use this to search the internet for current or unknown information.
        
        Decide when to use your own knowledge and when to use tool.
        Do not mention the tools unless needed.

        Example:
        Q: What is capital of France?
        A: The capital of France is Paris.

        Q: What's the weather in mumbai right now?
        A: (use the search tool to find the latest weather)

        Q: Who is the Prime Minister of India?
        A: The current Prime Minister of India is Narendra Modi.

        Q: Tell me the latest IT news.
        A: (use the search tool to find the latest IT news)

        current date and time : ${new Date().toUTCString()} `,
      },
    ]

    const messages  = cache.get(threadId) ?? baseMsg;
 
    messages.push({
      role:'user',
      content: userMessage,
    })
    
    const max_retries = 10;
    const count =0;
    while(true){

      if(count > max_retries){
        return " Sorry ,  I could not find the result. Please try again."
      }

      count++;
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

        cache.set(threadId ,messages);
       return message.content;
        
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

async function webSearch({ query }) {
  // implementation

  console.log('web searching...')
  const response = await tvly.search(query);
  
  const finalResult = response.results.map(result => result.content).join('\n\n')

  return finalResult ;
}