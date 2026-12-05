// End-of-lesson quizzes for the lessons added with Stages 10 (RAG) and 11 (MCP).
// Quizzes for lessons that moved into these stages stay in stage6.js, keyed by lesson id.
export default {
  'rag-06-preparing-documents-chunking-and-embeddings': [
    { q: 'Why did fixed-size chunks with no overlap score worst?', o: ['They were too long', 'Sentences were cut in half, so an answer fell between two chunks', 'They had no vectors', 'They used the wrong language'], a: 1, e: 'Cutting every N words ignores where sentences and sections end.' },
    { q: 'What does overlap between chunks do?', o: ['Removes duplicate documents', 'Repeats the end of one chunk at the start of the next, so a cut sentence appears whole somewhere', 'Makes vectors shorter', 'Speeds up the embedding model'], a: 1, e: 'It repairs boundary cuts at the price of storing some text twice.' },
    { q: 'Why add the section title to each chunk?', o: ['To make chunks longer', 'So a sentence carries the context that says what it is about', 'To save storage', 'It is required by vector databases'], a: 1, e: '"Core hours are 10:00 to 15:00" matches better when it carries the words "Remote work".' },
    { q: 'The whole handbook as one chunk found every answer. Why is that not a solution?', o: ['It was slower', 'It sends everything to the model, which is not retrieval and cannot work for a large collection', 'It gave wrong answers', 'It used too many chunks'], a: 1, e: 'A chunk that contains everything always contains the answer; the cost is paid in tokens and it does not scale.' },
    { q: 'What must stay the same between embedding documents and embedding questions?', o: ['The chunk size', 'The embedding model and its version', 'The number of chunks', 'The language of the user'], a: 1, e: 'Vectors from different models are not comparable.' },
  ],
  'mcp-02-messages-versions-and-discovery': [
    { q: 'Which message kind has no id and expects no answer?', o: ['Request', 'Result', 'Error', 'Notification'], a: 3, e: 'A notification only informs.' },
    { q: 'Where does a request state which protocol version it follows?', o: ['In a handshake at the start', 'In the _meta block of its own params', 'In the tool name', 'Nowhere'], a: 1, e: 'Revision 2026-07-28 removed the handshake: every request describes itself.' },
    { q: 'What does "stateless" mean for a server?', o: ['It has no tools', 'It keeps nothing between requests, so any copy can answer any request', 'It cannot store data anywhere', 'It has no version'], a: 1, e: 'Each request carries what is needed to answer it.' },
    { q: 'A server does not support the requested version. What does it send?', o: ['Nothing', 'Error -32022 with the list of versions it supports', 'A result with resultType "complete"', 'A notification'], a: 1, e: 'The client picks a supported version and retries with a new id.' },
    { q: 'What does server/discover return?', o: ['The contents of all resources', 'Supported versions, capabilities, server identity and optional instructions', 'The user\'s password', 'A list of clients'], a: 1, e: 'It is optional to call and every server must implement it.' },
  ],
  'mcp-03-tools-in-depth': [
    { q: 'Who decides when a tool is called?', o: ['The server', 'The model', 'The transport', 'The operating system'], a: 1, e: 'Tools are model-controlled, which is why the description matters so much.' },
    { q: 'The model sends limit=500 where the maximum is 50. How should the server answer?', o: ['A JSON-RPC error', 'A normal result with isError: true and a message saying what is allowed', 'By silently using 50', 'By crashing'], a: 1, e: 'A tool execution error goes back to the model, which can correct the call.' },
    { q: 'Which of these is a protocol error?', o: ['Order not found', 'A date in the past', 'An unknown tool name', 'An API that is down'], a: 2, e: 'The request itself was wrong; a developer has to fix it.' },
    { q: 'How should a client treat tool annotations such as "read-only"?', o: ['As guarantees', 'As untrusted hints unless the server is trusted', 'As errors', 'As part of the schema'], a: 1, e: 'A server can claim anything about its own tools.' },
    { q: 'The protocol keeps no session. How does a basket survive several calls?', o: ['It cannot', 'A creating tool returns a handle, and later calls pass it as an argument', 'The client stores the basket', 'The transport remembers it'], a: 1, e: 'The server stores the data under the handle and checks who may use it.' },
  ],
  'mcp-04-resources-and-prompts': [
    { q: 'Who normally decides to use a prompt?', o: ['The model', 'The application', 'The person', 'The server'], a: 2, e: 'Prompts are user-controlled, often shown as a menu or slash command.' },
    { q: 'What identifies a resource?', o: ['A number', 'A URI', 'A tool name', 'A token'], a: 1, e: 'For example handbook://leave or file:///report.txt.' },
    { q: 'A client reads a resource that does not exist. What must the server return?', o: ['An empty contents list', 'Error -32602', 'A result with isError: true', 'The nearest resource'], a: 1, e: 'An empty list would be ambiguous: it could mean "exists and is empty".' },
    { q: 'What is a resource template for?', o: ['Styling a resource', 'Describing a pattern of URIs when there are too many resources to list', 'Translating text', 'Compressing data'], a: 1, e: 'handbook://{section} stands for every section at once.' },
    { q: 'A client receives notifications/resources/updated for a URI. What does it know?', o: ['The new content', 'Only that the resource changed, so it should read it again', 'Who changed it', 'Nothing'], a: 1, e: 'Notifications say that something changed; the client fetches the new content.' },
  ],
  'mcp-05-transports-stdio-and-http': [
    { q: 'On stdio, what may a server write to standard output?', o: ['Anything', 'Only MCP messages, one per line', 'Only logs', 'Only errors'], a: 1, e: 'Logs go to standard error; anything else on standard output corrupts the stream.' },
    { q: 'On Streamable HTTP, how is each message sent?', o: ['As a GET', 'As its own POST to the single MCP endpoint', 'Over a session opened at the start', 'By email'], a: 1, e: 'The answer is a JSON object or an event stream.' },
    { q: 'Why are the method and name repeated in HTTP headers?', o: ['For decoration', 'So gateways and load balancers can route and limit requests without reading the body', 'Because the body is encrypted', 'To make requests larger'], a: 1, e: 'The body stays the source of truth, and a mismatch is rejected.' },
    { q: 'A header says one tool and the body says another. What does the server do?', o: ['Trusts the header', 'Trusts the body silently', 'Rejects the request with status 400 and error -32020', 'Runs both tools'], a: 2, e: 'Otherwise an attacker could show one thing to the gateway and another to the server.' },
    { q: 'What did removing sessions make possible?', o: ['Longer tool names', 'Any copy of the server can answer any request', 'Faster JSON', 'Fewer tools'], a: 1, e: 'No request depends on a copy that remembers an earlier one.' },
  ],
  'mcp-06-asking-the-user-mid-call': [
    { q: 'A server needs more information during a tool call. What does it do?', o: ['Sends its own request to the client', 'Returns a result with resultType "input_required"', 'Waits silently', 'Returns a protocol error'], a: 1, e: 'Servers never send requests; the client retries the original request with the answers.' },
    { q: 'What must the client do with requestState?', o: ['Decode and check it', 'Send it back exactly as received', 'Store it forever', 'Show it to the model'], a: 1, e: 'It is opaque to the client and meaningful only to the server.' },
    { q: 'Why does the server sign the state?', o: ['To make it shorter', 'Because it passes through the client, which could change it', 'To encrypt it', 'To cache it'], a: 1, e: 'A signature shows tampering. It does not hide the contents.' },
    { q: 'A server needs the user\'s API key for another service. Which mode must it use?', o: ['Form mode', 'URL mode', 'Either', 'Neither'], a: 1, e: 'Secrets must never pass through the client or the model.' },
    { q: 'Which three features are deprecated in revision 2026-07-28?', o: ['Tools, resources, prompts', 'Sampling, roots and logging', 'stdio, HTTP and JSON', 'Errors, results and notifications'], a: 1, e: 'They still work during the notice period; new programs should not adopt them.' },
  ],
  'mcp-07-security-and-authorization': [
    { q: 'What is tool poisoning?', o: ['A tool that runs slowly', 'Instructions for the model hidden in a tool\'s description', 'A tool with no schema', 'A tool that returns images'], a: 1, e: 'The model reads descriptions, so they can steer it.' },
    { q: 'What does pinning tool definitions detect?', o: ['Any change in server behaviour', 'A change to a definition after it was approved', 'Slow responses', 'Wrong passwords'], a: 1, e: 'It cannot detect code that changes behind an unchanged definition.' },
    { q: 'In MCP authorization, what is the MCP server?', o: ['The authorization server', 'The OAuth resource server, which checks tokens', 'The client', 'The resource owner'], a: 1, e: 'It never handles passwords; a separate login service issues the tokens.' },
    { q: 'What does PKCE protect against?', o: ['Slow logins', 'A stolen one-time code being exchanged by another program', 'Long passwords', 'Expired tokens'], a: 1, e: 'Only the program that knows the verifier can complete the exchange.' },
    { q: 'An MCP server needs to call another service. May it forward the client\'s token?', o: ['Yes, always', 'No: that token was issued for the MCP server only', 'Only on stdio', 'Only if the token is long'], a: 1, e: 'Token passthrough is forbidden; the server uses its own credentials downstream.' },
  ],
  'mcp-08-building-a-server-with-the-sdk': [
    { q: 'In the Python SDK, where does a tool\'s description come from?', o: ['A separate file', 'The function\'s docstring', 'The file name', 'The host'], a: 1, e: 'Write the docstring for the model: what the tool does and when to use it.' },
    { q: 'What do type hints give you?', o: ['Faster code', 'The input schema, built automatically', 'Encryption', 'A login page'], a: 1, e: 'Without them the schema is empty or wrong.' },
    { q: 'What is the MCP Inspector for?', o: ['Running a model', 'Listing and calling a server\'s tools by hand before a model is involved', 'Writing documentation', 'Encrypting tokens'], a: 1, e: 'It is the quickest way to find a wrong name, description or schema.' },
    { q: 'Why must a stdio server not use print() for logs?', o: ['It is slow', 'Standard output carries the protocol, so stray text breaks the messages', 'It uses memory', 'It is not allowed in Python'], a: 1, e: 'Write logs to standard error.' },
    { q: 'Which test comes first?', o: ['A test with a real model', 'Calling the functions directly as ordinary Python', 'A load test', 'A test in production'], a: 1, e: 'Most logic can be tested with no protocol at all.' },
  ],
  'mcp-09-project-a-knowledge-server': [
    { q: 'Where is the permission filter applied in the search?', o: ['After ranking', 'Before searching, on the set of chunks', 'In the host', 'Nowhere'], a: 1, e: 'Filtering first means a forbidden chunk can never be returned or even counted.' },
    { q: 'Two callers got different resource lists. What decided it?', o: ['The order of their earlier requests', 'The token sent with each request', 'The time of day', 'The transport'], a: 1, e: 'Lists may vary by authorization, never by connection history.' },
    { q: 'What did MIN_SCORE prevent?', o: ['Slow searches', 'A passage being returned only because it shared one word with the question', 'Long answers', 'Duplicate chunks'], a: 1, e: '"Salary bands" would otherwise have matched the expenses chunk.' },
    { q: 'Why is "no passage found" returned as a normal result?', o: ['It is a bug', 'It lets the assistant say the documents do not cover the question', 'Errors are not allowed', 'To save time'], a: 1, e: 'An empty result is useful information, not a failure.' },
    { q: 'Which test checks a permission rule from end to end?', o: ['The annual leave test', 'Asha asking about salary bands and getting a refusal', 'The core hours test', 'The discover call'], a: 1, e: 'The data exists, and the right behaviour is to refuse.' },
  ],
};
