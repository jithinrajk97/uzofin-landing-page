import './Button.scss';

export default function Button({ children, href, variant = 'primary', className = '', ...rest }) {
  return (
    <a className={`btn btn--${variant} ${className}`} href={href} {...rest}>
      <span className="btn__label">{children}</span>
      <span className="btn__arrows" aria-hidden="true">
        <span className="btn__strip">
          {[0, 1].map((i) => (
            <svg key={i} viewBox="0 0 14 20">
              <path d="M7.53 15L6.76 14.24L9.91 11.09L1.75 11.09L1.75 10L9.91 10L6.76 6.86L7.53 6.09L11.98 10.54L7.53 15" fill="currentColor" />
            </svg>
          ))}
        </span>
      </span>
    </a>
  );
}
