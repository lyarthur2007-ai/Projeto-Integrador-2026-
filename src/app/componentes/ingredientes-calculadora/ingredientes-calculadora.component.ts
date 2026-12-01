import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/core';

@Component({
  selector: 'app-ingredientes-calculadora',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './ingredientes-calculadora.component.html',
  styleUrls: ['./ingredientes-calculadora.component.css']
})
export class IngredientesCalculadoraComponent implements OnInit {
  calculadoraForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.calculadoraForm = this.fb.group({
      // Dados Gerais
      nomeReceita: ['Bolo de Chocolate', Validators.required],
      quantidadeAdquiridosPorReceita: [1, [Validators.required, Validators.min(1)]],
      tempoPreparoMinutos: [110, Validators.required],

      // Ingredientes (FormArray)
      ingredientes: this.fb.array([
        this.criarIngrediente('Farinha', 60.00, 1, 1000, 160),
        this.criarIngrediente('Açúcar', 40.00, 1, 1000, 120),
        this.criarIngrediente('Óleo', 9.00, 1, 900, 15)
      ]),

      // Embalagens (FormArray)
      embalagens: this.fb.array([
        this.criarEmbalagem('Supla para bolo', 20.00, 10, 1),
        this.criarEmbalagem('Sacos de confeiteiro', 12.00, 10, 1)
      ]),

      // Gás
      gasTempoMinutos: [60, Validators.required],
      gasKgH: [0.2, Validators.required],
      gasCapacidadeBotijao: [13, Validators.required],
      gasPrecoBotijao: [115, Validators.required],

      // Energia
      energiaPotenciaWatts: [2000, Validators.required],
      energiaTempoHoras: [1.5, Validators.required],
      energiaValorKwh: [0.74, Validators.required],

      // Água
      aguaQuantidadeLitros: [1000, Validators.required],
      aguaTempoLimpezaMin: [20, Validators.required],
      aguaTarifaM3: [5, Validators.required],

      // Mão de Obra
      maoObraValorHora: [14.2, Validators.required],
      maoObraHorasTrabalhadas: [2.8333, Validators.required],

      // Precificação
      margemLucroDesejada: [40, Validators.required],
      valorArredondado: [500.00, Validators.required]
    });
  }

  // --- GETTERS PARA OS FORMARRAYS ---
  get ingredientes(): FormArray {
    return this.calculadoraForm.get('ingredientes') as FormArray;
  }

  get embalagens(): FormArray {
    return this.calculadoraForm.get('embalagens') as FormArray;
  }

  criarIngrediente(nome: string, valor: number, pacotes: number, qtdPacote: number, qtdReceita: number): FormGroup {
    return this.fb.group({
      nome: [nome, Validators.required],
      valor: [valor, Validators.required],
      pacotes: [pacotes, Validators.required],
      qtdPacote: [qtdPacote, Validators.required],
      qtdReceita: [qtdReceita, Validators.required]
    });
  }

  criarEmbalagem(nome: string, valorEmb: number, qtdUnidades: number, qtdUsada: number): FormGroup {
    return this.fb.group({
      nome: [nome, Validators.required],
      valorEmbalagem: [valorEmb, Validators.required],
      quantidadeUnidades: [qtdUnidades, Validators.required],
      quantidadeUsada: [qtdUsada, Validators.required]
    });
  }

  adicionarIngrediente(): void {
    this.ingredientes.push(this.criarIngrediente('Novo Insumo', 0, 1, 1000, 0));
  }

  removerIngrediente(index: number): void {
    if (this.ingredientes.length > 1) this.ingredientes.removeAt(index);
  }

  adicionarEmbalagem(): void {
    this.embalagens.push(this.criarEmbalagem('Nova Embalagem', 0, 1, 1));
  }

  removerEmbalagem(index: number): void {
    if (this.embalagens.length > 1) this.embalagens.removeAt(index);
  }

  // --- CÁLCULOS DOS INGREDIENTES ---
  calcularValorGPorReceita(ing: FormGroup): number {
    const v = ing.get('valor')?.value || 0;
    const p = ing.get('pacotes')?.value || 1;
    const qPacote = ing.get('qtdPacote')?.value || 1;
    const qReceita = ing.get('qtdReceita')?.value || 0;
    return ((v * p) / qPacote) * qReceita;
  }

  calcularPerdaReais(ing: FormGroup): number {
    const valG = this.calcularValorGPorReceita(ing);
    return (valG * 0.10) + valG; // Acresce 10% de perda
  }

  get somatorioPerdaIngredientes(): number {
    let total = 0;
    for (const ctrl of this.ingredientes.controls) {
      total += this.calcularPerdaReais(ctrl as FormGroup);
    }
    return total;
  }

  get custoUnitarioIngredientes(): number {
    const qtdAdquirida = this.calculadoraForm.get('quantidadeAdquiridosPorReceita')?.value || 1;
    return qtdAdquirida > 0 ? this.somatorioPerdaIngredientes / qtdAdquirida : 0;
  }

  // --- CÁLCULOS DE EMBALAGENS ---
  calcularValorTotalEmbalagem(emb: FormGroup): number {
    const valEmb = emb.get('valorEmbalagem')?.value || 0;
    const qUnid = emb.get('quantidadeUnidades')?.value || 1;
    const qUsada = emb.get('quantidadeUsada')?.value || 1;
    const valorUnitario = qUnid > 0 ? valEmb / qUnid : 0;
    return valorUnitario * qUsada;
  }

  get somatorioEmbalagens(): number {
    let total = 0;
    for (const ctrl of this.embalagens.controls) {
      total += this.calcularValorTotalEmbalagem(ctrl as FormGroup);
    }
    return total;
  }

  // --- CÁLCULOS DE GÁS ---
  get gastoGas(): number {
    const t = this.calculadoraForm.get('gasTempoMinutos')?.value || 0;
    const kgh = this.calculadoraForm.get('gasKgH')?.value || 0;
    const b = this.calculadoraForm.get('gasCapacidadeBotijao')?.value || 13;
    const pb = this.calculadoraForm.get('gasPrecoBotijao')?.value || 0;
    // Fórmula: ((T / 60 * Kg/h) / B) * PB
    return ((t / 60 * kgh) / b) * pb;
  }

  // --- CÁLCULOS DE ENERGIA ---
  get consumoKwh(): number {
    const potencia = this.calculadoraForm.get('energiaPotenciaWatts')?.value || 0;
    const horas = this.calculadoraForm.get('energiaTempoHoras')?.value || 0;
    return (potencia * horas) / 1000;
  }

  get gastoEnergia(): number {
    const valorKwh = this.calculadoraForm.get('energiaValorKwh')?.value || 0;
    return this.consumoKwh * valorKwh;
  }

  // --- CÁLCULOS DE ÁGUA ---
  get custoAgua(): number {
    const litros = this.calculadoraForm.get('aguaQuantidadeLitros')?.value || 0;
    const tarifa = this.calculadoraForm.get('aguaTarifaM3')?.value || 0;
    // 1 m3 = 1000 litros
    return (litros / 1000) * tarifa;
  }

  // --- CÁLCULOS DE MÃO DE OBRA ---
  get custoMaoObra(): number {
    const valorHora = this.calculadoraForm.get('maoObraValorHora')?.value || 0;
    const horasTrab = this.calculadoraForm.get('maoObraHorasTrabalhadas')?.value || 0;
    return valorHora * horasTrab;
  }

  // --- TOTAL DE PRODUÇÃO E PRECIFICAÇÃO FINAL ---
  get valorTotalProducao(): number {
    return this.somatorioPerdaIngredientes + 
           this.somatorioEmbalagens + 
           this.gastoGas + 
           this.gastoEnergia + 
           this.custoAgua + 
           this.custoMaoObra;
  }

  get valorVender(): number {
    const custo = this.valorTotalProducao;
    const margem = (this.calculadoraForm.get('margemLucroDesejada')?.value || 0) / 100;
    // Fórmula de Margem de Lucro sobre o Preço de Venda: Custo / (1 - Margem)
    return margem < 1 ? custo / (1 - margem) : 0;
  }

  get lucroFinal(): number {
    const arredondado = this.calculadoraForm.get('valorArredondado')?.value || 0;
    return arredondado - this.valorTotalProducao;
  }
}