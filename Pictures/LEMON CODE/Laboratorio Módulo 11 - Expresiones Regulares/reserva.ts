interface Reserva {
  tipoHabitacion: "standard" | "suite";
  desayuno: boolean;
  pax: number;
  noches: number;
}

interface PreciosHabitacion {
  standard: number;
  suite: number;
}

abstract class ReservaBase {
  protected reservas: Reserva[];
  protected preciosHabitacion: PreciosHabitacion;
  protected readonly IVA = 0.21;
  protected readonly PRECIO_DESAYUNO = 15;

  constructor(reservas: Reserva[], preciosHabitacion: PreciosHabitacion) {
    this.reservas = reservas;
    this.preciosHabitacion = preciosHabitacion;
  }

  public calcularSubtotal(): number {
    return this.reservas.reduce((acumulado, reserva) => {
      return acumulado + this.calcularPrecioReserva(reserva);
    }, 0);
  }

  public calcularTotal(): number {
    const subtotal = this.calcularSubtotal();
    return subtotal + this.calcularIVA(subtotal);
  }

  protected calcularIVA(subtotal: number): number {
    return subtotal * this.IVA;
  }

  protected calcularCosteDesayuno(reserva: Reserva): number {
    return reserva.desayuno
      ? this.PRECIO_DESAYUNO * reserva.pax * reserva.noches
      : 0;
  }

  protected abstract calcularPrecioReserva(reserva: Reserva): number;
}

class ReservaClienteParticular extends ReservaBase {
  private readonly PRECIO_PERSONA_ADICIONAL = 40;

  constructor(reservas: Reserva[]) {
    super(reservas, {
      standard: 100,
      suite: 150,
    });
  }

  protected calcularPrecioReserva(reserva: Reserva): number {
    const precioHabitacion =
      this.preciosHabitacion[reserva.tipoHabitacion] * reserva.noches;

    const personasAdicionales = reserva.pax > 1 ? reserva.pax - 1 : 0;
    const costePersonasAdicionales =
      personasAdicionales * this.PRECIO_PERSONA_ADICIONAL * reserva.noches;

    const costeDesayuno = this.calcularCosteDesayuno(reserva);

    return precioHabitacion + costePersonasAdicionales + costeDesayuno;
  }
}

class ReservaTourOperador extends ReservaBase {
  private readonly DESCUENTO = 0.15;

  constructor(reservas: Reserva[]) {
    super(reservas, {
      standard: 100,
      suite: 100,
    });
  }

  protected calcularPrecioReserva(reserva: Reserva): number {
    const precioHabitacion =
      this.preciosHabitacion[reserva.tipoHabitacion] * reserva.noches;

    const costeDesayuno = this.calcularCosteDesayuno(reserva);

    const totalSinDescuento = precioHabitacion + costeDesayuno;

    return totalSinDescuento * (1 - this.DESCUENTO);
  }
}

const reservas: Reserva[] = [
  {
    tipoHabitacion: "standard",
    desayuno: false,
    pax: 1,
    noches: 3,
  },
  {
    tipoHabitacion: "standard",
    desayuno: false,
    pax: 1,
    noches: 4,
  },
  {
    tipoHabitacion: "suite",
    desayuno: true,
    pax: 2,
    noches: 1,
  },
];

const clienteParticular = new ReservaClienteParticular(reservas);
const tourOperador = new ReservaTourOperador(reservas);

console.log("CLIENTE PARTICULAR");
console.log("Subtotal:", clienteParticular.calcularSubtotal().toFixed(2));
console.log("Total:", clienteParticular.calcularTotal().toFixed(2));

console.log("TOUR OPERADOR");
console.log("Subtotal:", tourOperador.calcularSubtotal().toFixed(2));
console.log("Total:", tourOperador.calcularTotal().toFixed(2));