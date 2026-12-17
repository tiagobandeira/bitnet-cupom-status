# BitNet Cupom — acompanhamento do projeto

Página estática de apresentação do estado atual do BitNet Cupom: o que já está pronto, a fase em andamento, o caminho até o MVP e os pontos que dependem de terceiros.

## Estrutura

```text
.
├── index.html            # página única
├── status.json           # fonte do andamento das fases
├── assets/
│   ├── css/styles.css
│   ├── js/app.js
│   ├── img/              # recortes dos protótipos
│   └── favicon.svg
├── PROMPT_STATUS.md      # instruções de manutenção do status
├── .nojekyll             # evita o processamento Jekyll no GitHub Pages
└── README.md
```

## Ver localmente

A página não tem build nem dependências de instalação. Sirva a pasta por HTTP para que o navegador carregue o `status.json`:

```bash
python -m http.server 8000
```

Depois abra `http://localhost:8000`.

Ao abrir o `index.html` diretamente do disco, o navegador não consegue buscar o `status.json`; nesse caso a página usa uma cópia embutida em `index.html` como reserva. Essa cópia é um retrato da publicação e não é atualizada automaticamente; em produção, com a página servida por HTTP, o carregamento é sempre feito pelo `status.json`.

## Atualizar o andamento

Edite apenas `status.json`, seguindo as regras de `PROMPT_STATUS.md`. A página usa esses campos para montar o painel, a barra de progresso, a fase atual, o contador de fases e a lista de entregas. Não é necessário alterar HTML, CSS ou JavaScript para mudar o andamento.

Datas em `atualizado_em` e `concluido_em` usam o formato `AAAA-MM-DD`. Os status aceitos são exatamente `concluido`, `em_andamento` e `a_fazer`.

## Publicar

A raiz do repositório já é o site. Não há etapa de build, variáveis de ambiente ou banco de dados.

- **Vercel:** importe o repositório, escolha a preset **Other** (sem framework), deixe o diretório de saída como a raiz e publique. O `index.html` é servido diretamente.
- **GitHub Pages:** envie o repositório para o GitHub e ative o Pages em **Settings → Pages**, usando **Deploy from a branch**, branch `main`, pasta `/ (root)`. O arquivo `.nojekyll` evita o processamento pelo Jekyll.

O `status.json` é carregado por HTTP com validação de conteúdo. Se o arquivo estiver ausente ou inválido, a página mantém a última cópia embutida e registra um aviso no console.

## Origem do conteúdo

O acompanhamento foi consolidado a partir da documentação de análise, dos protótipos e da demonstração técnica do projeto, e a página foi montada como uma visão pública para o provedor. Os números de referência usados na seção “O que já está pronto” são da análise consolidada e da demonstração atual.
