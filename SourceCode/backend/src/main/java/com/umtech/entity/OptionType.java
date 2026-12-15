package com.umtech.entity;

/** How the products of one listing differ from each other. */
public enum OptionType {
    /** A listing with a single product. */
    NONE,
    /** Same part in several colors or versions, e.g. a back cover in Black / White. */
    COLOR,
    /** Same accessory made for several devices, e.g. a clear case for every model. */
    DEVICE
}
