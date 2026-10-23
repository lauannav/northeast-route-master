import { describe, expect, it } from "vitest";
import { bloqueioMotorista, inicioOrcamento } from "./motorista";
const inicio = "2026-11-01T08:00:00-03:00";
const fim = "2026-11-01T18:00:00-03:00";
describe("disponibilidade do motorista", () => {
  it("usa data e horário de São Luís", () => expect(inicioOrcamento("2026-11-01", "08:00")).toBe(inicio));
  it("permite motorista disponível sem conflito", () => expect(bloqueioMotorista({ disponivel: true, conflito: false, autorizado: false }, inicio, fim)).toBeNull());
  it("bloqueia indisponível sem autorização", () => expect(bloqueioMotorista({ disponivel: false, conflito: false, autorizado: false }, inicio, fim)).not.toBeNull());
  it("bloqueia disponível com conflito", () => expect(bloqueioMotorista({ disponivel: true, conflito: true, autorizado: false }, inicio, fim)).not.toBeNull());
  it("não permite ignorar conflito com autorização", () => expect(bloqueioMotorista({ disponivel: false, conflito: true, autorizado: true }, inicio, fim)).not.toBeNull());
  it("permite indisponível somente com autorização", () => expect(bloqueioMotorista({ disponivel: false, conflito: false, autorizado: true }, inicio, fim)).toBeNull());
  it("exige retorno para verificar o período", () => expect(bloqueioMotorista({ disponivel: true, conflito: false, autorizado: false }, inicio, null)).not.toBeNull());
});