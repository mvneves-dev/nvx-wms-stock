import type { InventoryCount, InventoryLot, PickingOrder, ProductSku, StockMovement, Warehouse, WmsState } from '../types/wms'

const day = (offset: number): string => { const date = new Date(); date.setDate(date.getDate() + offset); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}` }
const timestamp = (offset: number, hour: number): string => `${day(offset)}T${String(hour).padStart(2, '0')}:20:00-03:00`

export const warehouses: Warehouse[] = [
  { id: 'wh-bsb', code: 'CD-BSB', name: 'Centro de Distribuição Brasília', city: 'Brasília/DF', capacityUnits: 12000, managerName: 'Marcos Vinícius Rocha', active: true },
  { id: 'wh-gyn', code: 'CD-GYN', name: 'Centro de Distribuição Goiânia', city: 'Goiânia/GO', capacityUnits: 8500, managerName: 'Camila Nogueira', active: true },
  { id: 'wh-sp', code: 'HUB-SP', name: 'Hub Cross-Docking Guarulhos', city: 'Guarulhos/SP', capacityUnits: 6000, managerName: 'Rafael Martins', active: true },
]

export const products: ProductSku[] = [
  { id: 'p-001', sku: 'SKU-CAB-USB-C-01', ean: '7891000000007', name: 'Cabo USB-C 1 m reforçado', category: 'Eletrônicos', unit: 'UN', unitCost: 18.9, minStock: 80, maxStock: 500, trackExpiry: false, supplierName: 'Brascabos Componentes Ltda.', active: true },
  { id: 'p-002', sku: 'SKU-FON-BT-220', ean: '7891000000014', name: 'Fone Bluetooth corporativo', category: 'Eletrônicos', unit: 'UN', unitCost: 86.5, minStock: 35, maxStock: 220, trackExpiry: false, supplierName: 'Moura Tech Distribuição', active: true },
  { id: 'p-003', sku: 'SKU-FIL-PP-025', ean: '7891000000021', name: 'Filme stretch 500 mm 25 micras', category: 'Embalagens', unit: 'RL', unitCost: 42.8, minStock: 60, maxStock: 350, trackExpiry: false, supplierName: 'Embalagens Planalto S.A.', active: true },
  { id: 'p-004', sku: 'SKU-CAI-PAP-040', ean: '7891000000038', name: 'Caixa papelão onda dupla 40 cm', category: 'Embalagens', unit: 'UN', unitCost: 7.35, minStock: 180, maxStock: 1200, trackExpiry: false, supplierName: 'Caixas Goiás Indústria', active: true },
  { id: 'p-005', sku: 'SKU-LUV-NIT-M', ean: '7891000000045', name: 'Luva nitrílica azul tamanho M', category: 'Insumos Industriais', unit: 'CX', unitCost: 31.2, minStock: 45, maxStock: 300, trackExpiry: true, supplierName: 'MedSupply Centro-Oeste', active: true },
  { id: 'p-006', sku: 'SKU-ROL-6204-2RS', ean: '7891000000052', name: 'Rolamento blindado 6204 2RS', category: 'Componentes', unit: 'UN', unitCost: 24.7, minStock: 30, maxStock: 180, trackExpiry: false, supplierName: 'Rolamentos Nacional Ltda.', active: true },
  { id: 'p-007', sku: 'SKU-SEN-IND-24V', ean: '7891000000069', name: 'Sensor indutivo M18 24 Vcc', category: 'Componentes', unit: 'UN', unitCost: 149.9, minStock: 12, maxStock: 90, trackExpiry: false, supplierName: 'Automação Triângulo', active: true },
  { id: 'p-008', sku: 'SKU-FITA-48-100', ean: '7891000000076', name: 'Fita adesiva marrom 48 mm x 100 m', category: 'Embalagens', unit: 'RL', unitCost: 8.6, minStock: 120, maxStock: 800, trackExpiry: false, supplierName: 'Embalagens Planalto S.A.', active: true },
  { id: 'p-009', sku: 'SKU-ETQ-TERM-100', ean: '7891000000083', name: 'Etiqueta térmica 100 x 150 mm', category: 'Embalagens', unit: 'PCT', unitCost: 54.4, minStock: 25, maxStock: 160, trackExpiry: false, supplierName: 'Dataprint Suprimentos', active: true },
  { id: 'p-010', sku: 'SKU-ALC-ISOP-5L', ean: '7891000000090', name: 'Álcool isopropílico 5 litros', category: 'Insumos Industriais', unit: 'UN', unitCost: 92, minStock: 20, maxStock: 140, trackExpiry: true, supplierName: 'Química Santa Rita', active: true },
  { id: 'p-011', sku: 'SKU-INV-220-10A', ean: '7891000000106', name: 'Inversor de frequência 2,2 kW', category: 'Equipamentos', unit: 'UN', unitCost: 1280, minStock: 4, maxStock: 28, trackExpiry: false, supplierName: 'EletroMaq Brasil', active: true },
  { id: 'p-012', sku: 'SKU-MOT-1CV-4P', ean: '7891000000113', name: 'Motor elétrico trifásico 1 cv', category: 'Equipamentos', unit: 'UN', unitCost: 890, minStock: 5, maxStock: 32, trackExpiry: false, supplierName: 'EletroMaq Brasil', active: true },
  { id: 'p-013', sku: 'SKU-ABR-DISCO-7', ean: '7891000000120', name: 'Disco abrasivo corte inox 7 pol.', category: 'Insumos Industriais', unit: 'UN', unitCost: 12.75, minStock: 90, maxStock: 600, trackExpiry: false, supplierName: 'Ferragens União Centro-Oeste', active: true },
  { id: 'p-014', sku: 'SKU-FON-PA-80', ean: '7891000000137', name: 'Fonte chaveada 24 V 80 W', category: 'Componentes', unit: 'UN', unitCost: 67.5, minStock: 18, maxStock: 120, trackExpiry: false, supplierName: 'Automação Triângulo', active: true },
]

export const lots: InventoryLot[] = [
  { id: 'l-001', productId: 'p-001', warehouseId: 'wh-bsb', lotCode: 'BC241118A', binLocation: 'A-01-02', quantity: 120, reservedQuantity: 11, receivedAt: day(-36) },
  { id: 'l-002', productId: 'p-001', warehouseId: 'wh-gyn', lotCode: 'BC241205B', binLocation: 'A-02-01', quantity: 75, reservedQuantity: 0, receivedAt: day(-20) },
  { id: 'l-003', productId: 'p-002', warehouseId: 'wh-bsb', lotCode: 'FT241120C', binLocation: 'B-01-03', quantity: 26, reservedQuantity: 4, receivedAt: day(-32) },
  { id: 'l-004', productId: 'p-002', warehouseId: 'wh-sp', lotCode: 'FT241210A', binLocation: 'A-03-01', quantity: 32, reservedQuantity: 0, receivedAt: day(-12) },
  { id: 'l-005', productId: 'p-003', warehouseId: 'wh-bsb', lotCode: 'ST241201D', binLocation: 'C-01-04', quantity: 95, reservedQuantity: 12, receivedAt: day(-24) },
  { id: 'l-006', productId: 'p-003', warehouseId: 'wh-gyn', lotCode: 'ST241215A', binLocation: 'B-04-01', quantity: 64, reservedQuantity: 0, receivedAt: day(-10) },
  { id: 'l-007', productId: 'p-004', warehouseId: 'wh-bsb', lotCode: 'CX241210B', binLocation: 'D-02-02', quantity: 210, reservedQuantity: 20, receivedAt: day(-14) },
  { id: 'l-008', productId: 'p-004', warehouseId: 'wh-sp', lotCode: 'CX241216C', binLocation: 'C-01-01', quantity: 140, reservedQuantity: 0, receivedAt: day(-8) },
  { id: 'l-009', productId: 'p-005', warehouseId: 'wh-bsb', lotCode: 'LN240901X', binLocation: 'E-01-02', expiryDate: day(-9), quantity: 18, reservedQuantity: 3, receivedAt: day(-120) },
  { id: 'l-010', productId: 'p-005', warehouseId: 'wh-gyn', lotCode: 'LN250104A', binLocation: 'E-02-01', expiryDate: day(12), quantity: 22, reservedQuantity: 2, receivedAt: day(-40) },
  { id: 'l-011', productId: 'p-006', warehouseId: 'wh-bsb', lotCode: 'RL241125A', binLocation: 'F-01-01', quantity: 42, reservedQuantity: 0, receivedAt: day(-28) },
  { id: 'l-012', productId: 'p-006', warehouseId: 'wh-sp', lotCode: 'RL241215B', binLocation: 'F-02-01', quantity: 31, reservedQuantity: 0, receivedAt: day(-9) },
  { id: 'l-013', productId: 'p-007', warehouseId: 'wh-gyn', lotCode: 'SI241202A', binLocation: 'G-01-02', quantity: 9, reservedQuantity: 1, receivedAt: day(-22) },
  { id: 'l-014', productId: 'p-008', warehouseId: 'wh-bsb', lotCode: 'FA241210D', binLocation: 'C-03-02', quantity: 130, reservedQuantity: 15, receivedAt: day(-14) },
  { id: 'l-015', productId: 'p-008', warehouseId: 'wh-gyn', lotCode: 'FA241216A', binLocation: 'C-02-03', quantity: 88, reservedQuantity: 0, receivedAt: day(-8) },
  { id: 'l-016', productId: 'p-009', warehouseId: 'wh-bsb', lotCode: 'ET241210B', binLocation: 'H-01-01', quantity: 19, reservedQuantity: 0, receivedAt: day(-14) },
  { id: 'l-017', productId: 'p-010', warehouseId: 'wh-sp', lotCode: 'AI241115A', binLocation: 'I-01-02', expiryDate: day(18), quantity: 15, reservedQuantity: 0, receivedAt: day(-38) },
  { id: 'l-018', productId: 'p-011', warehouseId: 'wh-bsb', lotCode: 'IF241118A', binLocation: 'J-01-01', quantity: 7, reservedQuantity: 1, receivedAt: day(-35) },
  { id: 'l-019', productId: 'p-011', warehouseId: 'wh-gyn', lotCode: 'IF241210B', binLocation: 'J-02-01', quantity: 3, reservedQuantity: 0, receivedAt: day(-14) },
  { id: 'l-020', productId: 'p-012', warehouseId: 'wh-bsb', lotCode: 'MT241202C', binLocation: 'J-03-01', quantity: 8, reservedQuantity: 0, receivedAt: day(-22) },
  { id: 'l-021', productId: 'p-013', warehouseId: 'wh-sp', lotCode: 'DA241216A', binLocation: 'K-01-02', quantity: 0, reservedQuantity: 0, receivedAt: day(-8) },
  { id: 'l-022', productId: 'p-014', warehouseId: 'wh-gyn', lotCode: 'FC241210A', binLocation: 'G-02-02', expiryDate: day(7), quantity: 24, reservedQuantity: 4, receivedAt: day(-14) },
]

const movementTypes: StockMovement['type'][] = ['entrada_nf', 'saida_picking', 'transferencia', 'ajuste_inventario', 'avaria']
export const movements: StockMovement[] = Array.from({ length: 24 }, (_, index) => {
  const product = products[index % products.length]; const lot = lots[index % lots.length]; const type = movementTypes[index % movementTypes.length]
  const quantity = [36, 12, 20, 4, 2, 48][index % 6]; const previousQty = lot.quantity + quantity
  return { id: `mov-${String(index + 1).padStart(3, '0')}`, code: `MOV-${String(index + 1).padStart(6, '0')}`, type, productId: product.id, lotId: lot.id, warehouseId: lot.warehouseId, ...(type === 'transferencia' ? { destinationWarehouseId: warehouses[(index + 1) % warehouses.length].id } : {}), quantity, previousQty, newQty: type === 'entrada_nf' ? previousQty + quantity : Math.max(0, previousQty - quantity), unitCost: product.unitCost, documentRef: type === 'entrada_nf' ? `NF-e ${String(58210 + index)}` : `OP-${String(4100 + index)}`, operatorName: ['Bruno Almeida', 'Larissa Costa', 'Diego Fernandes'][index % 3], createdAt: timestamp(-((index % 14)), 8 + index % 9), ...(type === 'avaria' ? { notes: 'Avaria identificada na conferência de recebimento.' } : {}) }
})

export const pickingOrders: PickingOrder[] = [
  { id: 'pick-001', code: 'SEP-2026-01841', warehouseId: 'wh-bsb', customerName: 'Rede Cerrado de Materiais Ltda.', destinationCity: 'Anápolis/GO', priority: 'alta', status: 'pendente', items: [{ productId: 'p-001', lotId: 'l-001', requestedQty: 8, pickedQty: 0 }, { productId: 'p-004', lotId: 'l-007', requestedQty: 20, pickedQty: 0 }], createdAt: timestamp(-1, 9) },
  { id: 'pick-002', code: 'SEP-2026-01842', warehouseId: 'wh-bsb', customerName: 'Clínica Integrada Santa Helena', destinationCity: 'Brasília/DF', priority: 'urgente', status: 'em_separacao', assignedOperator: 'Bruno Almeida', items: [{ productId: 'p-001', lotId: 'l-001', requestedQty: 3, pickedQty: 2 }], createdAt: timestamp(-1, 10) },
  { id: 'pick-003', code: 'SEP-2026-01843', warehouseId: 'wh-gyn', customerName: 'Metalúrgica Vale do Meia Ponte', destinationCity: 'Aparecida de Goiânia/GO', priority: 'normal', status: 'conferido', assignedOperator: 'Larissa Costa', items: [{ productId: 'p-006', lotId: 'l-011', requestedQty: 6, pickedQty: 6 }], createdAt: timestamp(-2, 14) },
  { id: 'pick-004', code: 'SEP-2026-01844', warehouseId: 'wh-sp', customerName: 'Distribuidora Paulista de Automação', destinationCity: 'Campinas/SP', priority: 'alta', status: 'expedido', items: [{ productId: 'p-007', lotId: 'l-013', requestedQty: 2, pickedQty: 2 }], createdAt: timestamp(-3, 8), dispatchedAt: timestamp(-2, 17) },
  { id: 'pick-005', code: 'SEP-2026-01845', warehouseId: 'wh-bsb', customerName: 'Oficina Central Diesel Ltda.', destinationCity: 'Luziânia/GO', priority: 'normal', status: 'pendente', items: [{ productId: 'p-013', lotId: 'l-021', requestedQty: 10, pickedQty: 0 }], createdAt: timestamp(0, 8), notes: 'Aguardando reposição do endereço de picking.' },
  { id: 'pick-006', code: 'SEP-2026-01846', warehouseId: 'wh-gyn', customerName: 'Armazém do Campo Insumos Agrícolas', destinationCity: 'Rio Verde/GO', priority: 'normal', status: 'expedido', items: [{ productId: 'p-003', lotId: 'l-006', requestedQty: 12, pickedQty: 12 }], createdAt: timestamp(-5, 11), dispatchedAt: timestamp(-4, 16) },
  { id: 'pick-007', code: 'SEP-2026-01847', warehouseId: 'wh-sp', customerName: 'Soluções Elétricas Mantiqueira', destinationCity: 'Jundiaí/SP', priority: 'alta', status: 'em_separacao', assignedOperator: 'Diego Fernandes', items: [{ productId: 'p-014', lotId: 'l-022', requestedQty: 4, pickedQty: 1 }], createdAt: timestamp(0, 9) },
  { id: 'pick-008', code: 'SEP-2026-01848', warehouseId: 'wh-bsb', customerName: 'Construtora Horizonte Centro-Oeste', destinationCity: 'Formosa/GO', priority: 'normal', status: 'conferido', items: [{ productId: 'p-008', lotId: 'l-014', requestedQty: 15, pickedQty: 15 }], createdAt: timestamp(-1, 13) },
]

export const inventoryCounts: InventoryCount[] = [
  { id: 'cnt-001', code: 'INV-ROT-00621', warehouseId: 'wh-bsb', productId: 'p-001', lotId: 'l-001', systemQty: 120, countedQty: 116, divergence: -4, status: 'aberta', countedBy: 'Bruno Almeida', createdAt: timestamp(0, 8), notes: 'Diferença identificada no endereço A-01-02.' },
  { id: 'cnt-002', code: 'INV-ROT-00622', warehouseId: 'wh-gyn', productId: 'p-007', lotId: 'l-013', systemQty: 9, countedQty: 8, divergence: -1, status: 'aberta', countedBy: 'Larissa Costa', createdAt: timestamp(0, 9) },
  { id: 'cnt-003', code: 'INV-ROT-00619', warehouseId: 'wh-sp', productId: 'p-006', lotId: 'l-012', systemQty: 31, countedQty: 31, divergence: 0, status: 'concluida', countedBy: 'Diego Fernandes', createdAt: timestamp(-1, 14) },
  { id: 'cnt-004', code: 'INV-ROT-00612', warehouseId: 'wh-bsb', productId: 'p-004', lotId: 'l-007', systemQty: 208, countedQty: 210, divergence: 2, status: 'aplicada', countedBy: 'Bruno Almeida', createdAt: timestamp(-6, 10), appliedAt: timestamp(-5, 15) },
]

export const seedData: WmsState = {
  company: { name: 'NVX Logística & Distribuição Ltda.', cnpj: '12.345.678/0001-95', email: 'operacao@nvxlogistica.com.br', phone: '(61) 3344-7820', expiryAlertDays: 30 },
  activeRole: 'warehouse_manager', activeWarehouseId: 'wh-bsb', warehouses, products, lots, movements, pickingOrders, inventoryCounts,
}
