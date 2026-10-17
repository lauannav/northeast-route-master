const o = (...v: [string, string][]) => v.map(([value, label]) => ({ value, label }));

export const statusServico = o(["agendado", "Agendado"], ["confirmado", "Confirmado"], ["em_andamento", "Em andamento"], ["concluido", "Concluído"], ["cancelado", "Cancelado"]);
export const tipoServico = o(["turismo", "Turismo"], ["fretamento", "Fretamento"], ["transfer", "Transfer"], ["excursao", "Excursão"]);
export const statusOrcamento = o(["pendente", "Pendente"], ["enviado", "Enviado"], ["aprovado", "Aprovado"], ["recusado", "Recusado"]);
export const formasPagamento = o(["pix", "PIX"], ["dinheiro", "Dinheiro"], ["cartao", "Cartão"], ["transferencia", "Transferência"], ["boleto", "Boleto"]);
export const statusPagamento = o(["pendente", "Pendente"], ["pago", "Pago"], ["atrasado", "Atrasado"]);
export const tipoVeiculo = o(["van", "Van"], ["micro", "Micro-ônibus"], ["onibus", "Ônibus"], ["4x4", "Caminhonete 4x4"], ["carro", "Carro"]);
export const statusVeiculo = o(["disponivel", "Disponível"], ["em_viagem", "Em viagem"], ["manutencao", "Em manutenção"]);
export const tipoManutencao = o(["preventiva", "Preventiva"], ["corretiva", "Corretiva"], ["revisao", "Revisão"], ["pneus", "Pneus"], ["documentacao", "Documentação"]);
export const statusManutencao = o(["agendada", "Agendada"], ["realizada", "Realizada"]);
export const tipoCliente = o(["pessoa", "Pessoa física"], ["agencia", "Agência"], ["empresa", "Empresa"]);
