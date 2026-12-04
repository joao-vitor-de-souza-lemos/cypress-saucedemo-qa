// =============================================================================
// CUSTOM COMMANDS — cypress/support/commands.js
// =============================================================================
// Este arquivo define comandos customizados que estendem o Cypress.
// Comandos customizados evitam repetição de código (DRY - Don't Repeat Yourself)
// e tornam os testes mais legíveis e fáceis de manter.
//
// Para usar nos testes: cy.nomeDoComando(args)
// =============================================================================

// -----------------------------------------------------------------------------
// cy.login(username, password)
// -----------------------------------------------------------------------------
// Realiza autenticação com login direto (sem cy.session()).
// O cy.session() foi removido por incompatibilidade com o Electron no runner
// do GitHub Actions: os cookies restaurados pelo session cache não eram
// enviados nas requisições HTTP, causando 404 ao visitar /inventory.html.
// O login direto é executado antes de cada teste que depende de autenticação.
// Aguarda a lista de produtos (.inventory_list) para garantir que a página
// carregou completamente antes de prosseguir — mais robusto que verificar
// apenas a URL.
// -----------------------------------------------------------------------------
Cypress.Commands.add('login', (username, password) => {
  cy.visit('/')
  cy.get('[data-test="username"]').type(username)
  cy.get('[data-test="password"]').type(password)
  cy.get('[data-test="login-button"]').click()
  cy.get('.inventory_list').should('be.visible') // aguarda a listagem de produtos carregar completamente
})

// -----------------------------------------------------------------------------
// cy.addToCart(productName)
// -----------------------------------------------------------------------------
// Adiciona um produto ao carrinho pela página de listagem.
// Navega pelo contexto do produto via .parents() para encontrar o botão correto,
// garantindo que apenas o produto com o nome exato seja clicado.
// -----------------------------------------------------------------------------
Cypress.Commands.add('addToCart', (productName) => {
  cy.contains('.inventory_item_name', productName)
    .parents('.inventory_item')
    .find('button')
    .should('have.text', 'Add to cart')
    .click()
})

// -----------------------------------------------------------------------------
// cy.completeCheckout(firstName, lastName, postalCode)
// -----------------------------------------------------------------------------
// Executa todo o fluxo de checkout do carrinho até a confirmação do pedido.
// Útil para testes que precisam de um pedido finalizado como pré-condição,
// sem que esse processo seja o foco do cenário de teste.
// -----------------------------------------------------------------------------
Cypress.Commands.add('completeCheckout', (firstName, lastName, postalCode) => {
  cy.get('[data-test="checkout"]').click()
  cy.get('[data-test="firstName"]').type(firstName)
  cy.get('[data-test="lastName"]').type(lastName)
  cy.get('[data-test="postalCode"]').type(postalCode)
  cy.get('[data-test="continue"]').click()
  cy.get('[data-test="finish"]').click()
  cy.url().should('include', '/checkout-complete')
})