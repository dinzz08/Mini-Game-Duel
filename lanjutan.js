function pemain (nama, energi) {
    let pemain = {};
    pemain.nama = nama;
    pemain.energi = energi;

    pemain.makan = function(porsi) {
        this.energi +=porsi;
        console.log('Halo ${this.nama}, selamat makan');
    }
    return pemain;
}
let pemain1 = Pemain('Andi',10);
let pemain2 = Pemain('Donny',10);

pemain1.makan(5);