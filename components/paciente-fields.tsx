import { AntirrabicaField } from "@/components/antirrabica-field";
import { EdadField } from "@/components/edad-field";
import { Choices, Field } from "@/components/field";
import type { Paciente, Tutor } from "@/lib/types";

export function AnimalFields({ paciente }: { paciente?: Paciente }) {
  return (
    <div className="grid-2">
      <Choices
        name="especie"
        legend="Especie"
        defaultValue={paciente?.especie}
        options={[
          { value: "canino", label: "Canino" },
          { value: "felino", label: "Felino" },
        ]}
      />
      <Choices
        name="sexo"
        legend="Sexo"
        defaultValue={paciente?.sexo}
        options={[
          { value: "macho", label: "Macho" },
          { value: "hembra", label: "Hembra" },
        ]}
      />
      <EdadField
        initialUnknown={Boolean(paciente) && paciente?.edadCantidad == null}
        cantidad={paciente?.edadCantidad ?? null}
        unidad={paciente?.edadUnidad ?? null}
      />
      <Choices
        name="estado_reproductivo"
        legend="Estado reproductivo"
        defaultValue={paciente?.estadoReproductivo ?? "desconocido"}
        options={[
          { value: "entero", label: "Entero" },
          { value: "castrado", label: "Castrado" },
          { value: "desconocido", label: "No consta" },
        ]}
      />
      <Field label="Nombre" hint="Si no tiene, dejalo vacío.">
        <input name="nombre" defaultValue={paciente?.nombre ?? ""} maxLength={80} />
      </Field>
      <Field label="Raza">
        <input name="raza" defaultValue={paciente?.raza ?? ""} maxLength={80} />
      </Field>
      <Field label="Pelaje">
        <input name="pelaje" defaultValue={paciente?.pelaje ?? ""} maxLength={80} placeholder="Color y largo" />
      </Field>
      <Field label="Peso" hint="En kilos. Podés usar coma.">
        <input
          name="peso_kg"
          inputMode="decimal"
          defaultValue={paciente?.pesoKg ?? ""}
          placeholder="0,0"
        />
      </Field>
    </div>
  );
}

export function SanitarioFields({ paciente }: { paciente?: Paciente }) {
  return (
    <div className="grid-2">
      <AntirrabicaField vacunado={paciente ? paciente.antirrabica : undefined} fecha={paciente?.antirrabicaFecha} />
      <Field label="Antiparasitario interno" hint="Producto, si lo recuerdan.">
        <input
          name="antiparasitario_interno"
          defaultValue={paciente?.antiparasitarioInterno ?? ""}
          maxLength={120}
        />
      </Field>
      <Field label="Fecha interno">
        <input
          type="date"
          name="antiparasitario_interno_fecha"
          defaultValue={paciente?.antiparasitarioInternoFecha ?? ""}
        />
      </Field>
      <Field label="Antiparasitario externo">
        <input
          name="antiparasitario_externo"
          defaultValue={paciente?.antiparasitarioExterno ?? ""}
          maxLength={120}
        />
      </Field>
      <Field label="Fecha externo">
        <input
          type="date"
          name="antiparasitario_externo_fecha"
          defaultValue={paciente?.antiparasitarioExternoFecha ?? ""}
        />
      </Field>
      <Field label="Otros" className="span-2" hint="Señas, conducta, antecedentes que no entren en otro campo.">
        <textarea name="observaciones" defaultValue={paciente?.observaciones ?? ""} maxLength={2000} />
      </Field>
    </div>
  );
}

export function TutorFields({ tutor }: { tutor?: Tutor }) {
  return (
    <div className="grid-2">
      <Field label="Tutor" className="span-2">
        <input
          name="tutor_nombre"
          defaultValue={tutor?.nombre ?? ""}
          maxLength={120}
          autoComplete="name"
          required
        />
      </Field>
      <Field label="Contacto">
        <input
          name="tutor_contacto"
          defaultValue={tutor?.contacto ?? ""}
          maxLength={80}
          autoComplete="tel"
          required
        />
      </Field>
      <Field label="DNI" hint="Opcional.">
        <input name="tutor_documento" defaultValue={tutor?.documento ?? ""} maxLength={20} />
      </Field>
      <Field label="Domicilio" className="span-2">
        <input
          name="tutor_domicilio"
          defaultValue={tutor?.domicilio ?? ""}
          maxLength={200}
          autoComplete="street-address"
          required
        />
      </Field>
    </div>
  );
}
