import { useState } from "react";
import { HEADER_IMAGE_BASE64 } from "../assets/header-orcamento";
import { CHECK_IMAGE_BASE64 } from "../assets/check";

interface Service {
  title: string;
  description: string;
}

interface FormData {
  clientName: string;
  services: Service[];
  totalValue: string;
  estimatedDays: string;
  responsibleName: string;
}

export default function QuoteGenerator() {
  const [formData, setFormData] = useState<FormData>({
    clientName: "",
    services: [{ title: "", description: "" }],
    totalValue: "",
    estimatedDays: "",
    responsibleName: "Renan Rogerio",
  });

  const [isGenerating, setIsGenerating] = useState(false);

  // ============================
  // GERENCIAMENTO DE SERVICOS
  // ============================

  const addService = () => {
    setFormData({
      ...formData,
      services: [...formData.services, { title: "", description: "" }],
    });
  };

  const removeService = (index: number) => {
    const newServices = formData.services.filter((_, i) => i !== index);
    setFormData({ ...formData, services: newServices });
  };

  const updateService = (
    index: number,
    field: keyof Service,
    value: string,
  ) => {
    const newServices = [...formData.services];
    newServices[index][field] = value;
    setFormData({ ...formData, services: newServices });
  };

  // ============================
  // FORMATACAO DE MOEDA (BRL)
  // ============================

  const formatCurrency = (value: string): string => {
    // Remove tudo que não é número
    const numbers = value.replace(/\D/g, "");

    // Converte para centavos e formata
    const amount = (parseInt(numbers || "0", 10) / 100).toFixed(2);

    // Formata para o padrão brasileiro: 1.234,56
    return amount.replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  // ============================
  // GERACAO DO PDF (jsPDF nativo)
  // ============================

  const generatePDF = async () => {
    setIsGenerating(true);

    try {
      const { jsPDF } = await import("jspdf");

      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = 210;
      const imgWidth = pageWidth;
      const imgHeight = 50;

      // -- Header image --
      doc.addImage(HEADER_IMAGE_BASE64, "PNG", 0, 0, imgWidth, imgHeight);
      let yPos = imgHeight + 15;

      // -- Cliente --
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(51, 51, 51);
      doc.text("Cliente:", 30, yPos);

      doc.setFont("helvetica", "normal");
      doc.text(formData.clientName, 55, yPos);
      yPos += 15;

      // -- Titulo: Servicos Inclusos --
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(46, 92, 138);
      doc.text("Servicos Inclusos", 30, yPos);
      yPos += 12;

      // -- Lista de servicos --
      formData.services.forEach((service) => {
        // Check verde
        doc.setFontSize(14);
        doc.addImage(CHECK_IMAGE_BASE64, "PNG", 30, yPos - 3, 3.7, 3.7);

        // Titulo do servico
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(51, 51, 51);
        doc.text(service.title, 40, yPos);

        // Descricao (se houver)
        if (service.description) {
          yPos += 5;
          doc.setFontSize(10);
          doc.setFont("helvetica", "normal");
          doc.setTextColor(102, 102, 102);
          doc.text(service.description, 40, yPos);
        }

        // Linha divisoria
        yPos += 3;
        doc.setDrawColor(224, 224, 224);
        doc.setLineWidth(0.5);
        doc.line(40, yPos, 180, yPos);
        yPos += 8;
      });

      yPos += 12;

      // -- Caixas: Valor e Prazo --
      const boxWidth = 75;
      const boxHeight = 28;

      // Caixa 1 — Valor
      doc.setFillColor(245, 245, 245);
      doc.setDrawColor(224, 224, 224);
      doc.rect(30, yPos, boxWidth, boxHeight, "FD");

      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(102, 102, 102);
      doc.text("Valor do Servico", 30 + boxWidth / 2, yPos + 9, {
        align: "center",
      });

      doc.setFontSize(20);
      doc.setTextColor(46, 92, 138);
      doc.text("R$ " + formData.totalValue, 30 + boxWidth / 2, yPos + 20, {
        align: "center",
      });

      // Caixa 2 — Prazo
      const box2X = 30 + boxWidth + 5;
      doc.setFillColor(245, 245, 245);
      doc.rect(box2X, yPos, boxWidth, boxHeight, "FD");

      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(102, 102, 102);
      doc.text("Prazo Estimado", box2X + boxWidth / 2, yPos + 9, {
        align: "center",
      });

      doc.setFontSize(20);
      doc.setTextColor(46, 92, 138);
      doc.text(
        formData.estimatedDays + " dias*",
        box2X + boxWidth / 2,
        yPos + 18,
        { align: "center" },
      );

      doc.setFontSize(9);
      doc.setFont("helvetica", "italic");
      doc.setTextColor(153, 153, 153);
      doc.text(
        "*Podendo se estender em caso de chuvas",
        box2X + boxWidth / 2,
        yPos + 25,
        { align: "center" },
      );

      yPos += boxHeight + 15;

      // -- Slogan --
      doc.setFontSize(13);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(46, 92, 138);
      doc.text(
        "Trabalho duravel que valoriza seu imovel!",
        pageWidth / 2,
        yPos,
        { align: "center" },
      );
      yPos += 15;

      // -- CTA --
      doc.setFontSize(14);
      doc.setTextColor(51, 51, 51);
      doc.text("Vamos comecar?", pageWidth / 2, yPos, { align: "center" });
      yPos += 8;

      doc.setFontSize(11);
      doc.setTextColor(102, 102, 102);
      doc.text("Entre em contato:", pageWidth / 2, yPos, { align: "center" });
      yPos += 5;

      // -- Linha separadora --
      doc.setDrawColor(46, 92, 138);
      doc.setLineWidth(0.5);
      doc.line(30, yPos, 180, yPos);
      yPos += 10;

      // -- Contato --
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(51, 51, 51);
      doc.text(
        formData.responsibleName + " \u2013 JR Pinturas",
        pageWidth / 2,
        yPos,
        { align: "center" },
      );
      yPos += 6;

      doc.setFont("helvetica", "normal");
      doc.setTextColor(46, 92, 138);
      doc.text(
        "(14) 98826-5044  \u2022  (14) 99685-5638",
        pageWidth / 2,
        yPos,
        { align: "center" },
      );
      yPos += 5;

      doc.setFontSize(10);
      doc.setTextColor(102, 102, 102);
      doc.text("@jrpinturas_emgeral", pageWidth / 2, yPos, { align: "center" });

      // -- Salvar --
      doc.save(
        "Orcamento_" + formData.clientName.replace(/\s+/g, "_") + ".pdf",
      );
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
      alert("Erro ao gerar o PDF. Por favor, tente novamente.");
    } finally {
      setIsGenerating(false);
    }
  };

  // ============================
  // RENDER
  // ============================

  const isFormValid =
    formData.clientName && formData.totalValue && formData.estimatedDays;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-8">
        {/* Titulo */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Gerador de Orcamentos
          </h1>
          <p className="text-gray-600">
            Preencha os dados abaixo para gerar um orcamento profissional
          </p>
        </div>

        <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
          {/* Nome do Cliente */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nome do Cliente
            </label>
            <input
              type="text"
              value={formData.clientName}
              onChange={(e) =>
                setFormData({ ...formData, clientName: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Digite o nome do cliente"
              required
            />
          </div>

          {/* Servicos */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Servicos
            </label>
            <div className="space-y-4">
              {formData.services.map((service, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-lg p-4"
                >
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-sm font-medium text-gray-700">
                      Servico {index + 1}
                    </span>
                    {formData.services.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeService(index)}
                        className="text-red-600 hover:text-red-700 text-sm"
                      >
                        Remover
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={service.title}
                    onChange={(e) =>
                      updateService(index, "title", e.target.value)
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-2"
                    placeholder="Titulo do servico"
                    required
                  />
                  <input
                    type="text"
                    value={service.description}
                    onChange={(e) =>
                      updateService(index, "description", e.target.value)
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="Descricao do servico (opcional)"
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addService}
              className="mt-3 text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              + Adicionar Servico
            </button>
          </div>

          {/* Valor e Prazo */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Valor Total (R$)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={formData.totalValue}
                onChange={(e) => {
                  const formatted = formatCurrency(e.target.value);
                  if (formatted !== "0,00") {
                    setFormData({ ...formData, totalValue: formatted });
                  } else {
                    setFormData({ ...formData, totalValue: "" });
                  }
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="0,00"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Prazo Estimado (dias)
              </label>
              <input
                type="text"
                value={formData.estimatedDays}
                onChange={(e) =>
                  setFormData({ ...formData, estimatedDays: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                placeholder="10"
                required
              />
            </div>
          </div>

          {/* Nome do Responsavel */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nome do Responsavel
            </label>
            <input
              type="text"
              value={formData.responsibleName}
              onChange={(e) =>
                setFormData({ ...formData, responsibleName: e.target.value })
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              placeholder="Renan Rogerio"
              required
            />
          </div>

          {/* Botao Gerar PDF */}
          <button
            type="button"
            onClick={generatePDF}
            disabled={isGenerating || !isFormValid}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isGenerating ? "Gerando PDF..." : "Gerar Orcamento PDF"}
          </button>
        </form>
      </div>
    </div>
  );
}
