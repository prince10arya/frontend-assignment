import FormField from '../FormField/FormField';

/**
 * Step 1 – Personal Information.
 * Purely presentational — no validation logic.
 */
export default function PersonalStep({ data, errors, onChange }) {
  return (
    <div>
      <h2 className="mb-1 text-[1.1rem] font-semibold text-white">Personal Information</h2>
      <p className="mb-5 text-[0.83rem] text-white/35">Let's start with the basics.</p>

      <div className="flex flex-col gap-4">
        <FormField
          id="fullName"
          label="Full Name"
          value={data.fullName}
          onChange={(v) => onChange('fullName', v)}
          error={errors.fullName}
          placeholder="Jane Doe"
          autoComplete="name"
        />
        <FormField
          id="email"
          label="Email Address"
          type="email"
          value={data.email}
          onChange={(v) => onChange('email', v)}
          error={errors.email}
          placeholder="jane@example.com"
          autoComplete="email"
        />
        <FormField
          id="phone"
          label="Phone Number"
          type="tel"
          value={data.phone}
          onChange={(v) => onChange('phone', v)}
          error={errors.phone}
          placeholder="10-digit number"
          autoComplete="tel"
        />
      </div>
    </div>
  );
}
