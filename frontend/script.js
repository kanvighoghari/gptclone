const input = document.querySelector('#input');
const chatContainer = document.querySelector('#chatContainer');
const askbtn = document.querySelector('#ask');
const loading = document.createElement('div');

const threadId = Date.now().toString(36) + Math.random().toString(36).substring(2,8);                 

loading.className = 'my-6 animate-pulse';
loading.textContent = 'Thinking...'


input?.addEventListener('keyup', handleEnter);
askbtn?.addEventListener('click', handleask);


 async function generate(text){

    const msg = document.createElement('div');
    msg.className = `my-6 bg-neutral-800 p-3 rounded-xl ml-auto max-w-fit`;
    msg.textContent = text;
    chatContainer?.appendChild(msg);
    input.value='';

    chatContainer?.appendChild(loading);

    const assistantResponse = await callServer(text);

    const assistantMsgElem = document.createElement('div');
    assistantMsgElem.className = `max-w-fit`;
    assistantMsgElem.textContent = assistantResponse;

    loading.remove();
    chatContainer?.append(assistantMsgElem);
}

async function  callServer(inputText){
    const response = await fetch('http://localhost:3000/chat' , {
        method:'POST',
        headers:{
            'content-type': 'application/json'
        },
        body: JSON.stringify({threadId ,message: inputText})

    });

    if(!response.ok){
        throw new Error("errrorr")
    }

    const result = await response.json();
    return result.message;
};

function handleask(e){
    const text = input?.value.trim();
    if(!text){
            return;
        }

        generate(text)

}

function handleEnter(e){
    if(e.key==='Enter'){
        const text = input?.value.trim();
        if(!text){
            return;
        }

        generate(text)
    }
}