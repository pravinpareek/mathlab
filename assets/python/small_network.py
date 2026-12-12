"""Trace and check a two-unit ReLU network with a scalar squared-error loss."""

EXAMPLE = dict(wa=1, ba=-1, wb=0.5, bb=0, va=2, vb=-1, c=0.5)


def forward(parameters, x, y):
    za = parameters["wa"] * x + parameters["ba"]
    zb = parameters["wb"] * x + parameters["bb"]
    ha, hb = max(0, za), max(0, zb)
    prediction = parameters["va"] * ha + parameters["vb"] * hb + parameters["c"]
    residual = prediction - y
    return dict(za=za, zb=zb, ha=ha, hb=hb, prediction=prediction, r=residual, loss=residual**2 / 2)


def backward(parameters, x, values):
    r = values["r"]
    # The backward convention at the ReLU kink is to return zero.
    dza = r * parameters["va"] if values["za"] > 0 else 0
    dzb = r * parameters["vb"] if values["zb"] > 0 else 0
    return dict(wa=dza*x, ba=dza, wb=dzb*x, bb=dzb, va=r*values["ha"], vb=r*values["hb"],
                c=r, x=dza*parameters["wa"] + dzb*parameters["wb"])


def centered_difference(parameters, x, y, key, step):
    high = forward({**parameters, key: parameters[key] + step}, x, y)["loss"]
    low = forward({**parameters, key: parameters[key] - step}, x, y)["loss"]
    return (high - low) / (2 * step)


if __name__ == "__main__":
    values = forward(EXAMPLE, 2, 0.5)
    gradients = backward(EXAMPLE, 2, values)
    print(f"Prediction {values['prediction']:.2f}, loss {values['loss']:.2f}")
    print(f"Input-weight gradients: A {gradients['wa']:.2f}, B {gradients['wb']:.2f}")
    print(f"Shared-input gradient: {gradients['x']:.2f}")
    print(f"Centered slope at wA=1: {centered_difference(EXAMPLE, 2, 0.5, 'wa', 0.01):.2f}")
    kink = {**EXAMPLE, "wa": 0.5}
    chosen = backward(kink, 2, forward(kink, 2, 0.5))["wa"]
    print(f"At the kink: selected slope {chosen:.3f}, centered slope "
          f"{centered_difference(kink, 2, 0.5, 'wa', 0.01):.3f}")
