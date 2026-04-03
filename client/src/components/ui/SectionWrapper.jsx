function SectionWrapper({ title, children }) {
  return (
    <section className="mb-6">
      {title && <h3 className="text-[15px] font-semibold text-whatsapp-text mb-3">{title}</h3>}
      {children}
    </section>
  );
}

export default SectionWrapper;
