# def f(x, y):
#     return x + y

# def runge_kutta_4(x0, y0, x, h):
#     n = int((x - x0) / h)
#     y = y0

#     for i in range(n):
#         k1 = h * f(x0, y)
#         k2 = h * f(x0 + h/2, y + k1/2)
#         k3 = h * f(x0 + h/2, y + k2/2)
#         k4 = h * f(x0 + h, y + k3)

#         y = y + (k1 + 2*k2 + 2*k3 + k4) / 6
#         x0 = x0 + h

#     return y

# print(runge_kutta_4(0, 1, 0.2, 0.1))


import numpy as np


def f1(t, x, y):
    return x + y


def f2(t, x, y):
    return x - y

def runge_kutta(t0, x0, y0, t, h):
    n = int((t - t0) / h)

    x = x0
    y = y0

    for i in range(n):
      
        k1x = f1(t0, x, y)
        k2x = f1(t0 + h/2, x + h*k1x/2, y + h*f2(t0, x, y)/2)
        k3x = f1(t0 + h/2, x + h*k2x/2, y + h*f2(t0, x, y)/2)
        k4x = f1(t0 + h, x + h*k3x, y + h*f2(t0, x, y))

       
        k1y = f2(t0, x, y)
        k2y = f2(t0 + h/2, x + h*k1x/2, y + h*k1y/2)
        k3y = f2(t0 + h/2, x + h*k2x/2, y + h*k2y/2)
        k4y = f2(t0 + h, x + h*k3x, y + h*k3y)

      
        x = x + (h/6)*(k1x + 2*k2x + 2*k3x + k4x)
        y = y + (h/6)*(k1y + 2*k2y + 2*k3y + k4y)

        t0 = t0 + h

    return x, y


x_val, y_val = runge_kutta(0, 1, 0, 0.2, 0.1)

print("x at t=0.2:", x_val)
print("y at t=0.2:", y_val)

